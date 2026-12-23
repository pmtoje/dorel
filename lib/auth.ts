import "server-only";
import { createHash, createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "dorel_admin";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET must be set (at least 32 characters)");
  return s;
}

const sign = (data: string) => createHmac("sha256", secret()).update(data).digest("base64url");
const digest = (v: string) => createHash("sha256").update(v).digest();

export function adminConfigured() {
  return !!(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD && (process.env.SESSION_SECRET?.length ?? 0) >= 32);
}

/** Constant-time check of the email and password against the ADMIN_EMAIL / ADMIN_PASSWORD settings. */
export function checkCredentials(email: string, password: string) {
  const wantEmail = process.env.ADMIN_EMAIL ?? "";
  const wantPass = process.env.ADMIN_PASSWORD ?? "";
  if (!wantEmail || !wantPass) return false;
  const okEmail = timingSafeEqual(digest(email.trim().toLowerCase()), digest(wantEmail.trim().toLowerCase()));
  const okPass = timingSafeEqual(digest(password), digest(wantPass));
  return okEmail && okPass;
}

export async function startSession(email: string) {
  const payload = Buffer.from(JSON.stringify({ email, exp: Date.now() + MAX_AGE * 1000 })).toString("base64url");
  (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function currentAdmin(): Promise<{ email: string } | null> {
  if (!adminConfigured()) return null;
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  const [payload, sig] = raw.split(".");
  if (!payload || !sig) return null;
  const expected = sign(payload);
  if (sig.length !== expected.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (typeof data.exp !== "number" || data.exp < Date.now()) return null;
    // Sessions end if the admin email is changed in the settings.
    if (String(data.email).toLowerCase() !== process.env.ADMIN_EMAIL!.trim().toLowerCase()) return null;
    return { email: data.email };
  } catch {
    return null;
  }
}

/** Use at the top of every admin page and action. */
export async function requireAdmin() {
  const admin = await currentAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

// Simple in-memory limit on failed logins: 5 per 15 minutes per IP.
const failures = new Map<string, { count: number; until: number }>();
export function loginBlocked(ip: string) {
  const f = failures.get(ip);
  return !!f && f.count >= 5 && f.until > Date.now();
}
export function recordFailure(ip: string) {
  const f = failures.get(ip);
  const fresh = !f || f.until < Date.now();
  failures.set(ip, { count: fresh ? 1 : f!.count + 1, until: Date.now() + 15 * 60 * 1000 });
}
export function clearFailures(ip: string) {
  failures.delete(ip);
}
