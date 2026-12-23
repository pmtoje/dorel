// PAYSTACK_API_BASE is only for local testing against a mock server.
const BASE = process.env.PAYSTACK_API_BASE || "https://api.paystack.co";

export async function paystack<T = unknown>(path: string, init?: RequestInit): Promise<{ status: boolean; message: string; data: T }> {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) throw new Error("Payments are not configured yet. Please order via WhatsApp.");
  const res = await fetch(BASE + path, {
    ...init,
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", ...init?.headers },
    cache: "no-store",
  });
  const json = await res.json();
  if (!res.ok || !json.status) throw new Error(json.message || "Paystack request failed");
  return json;
}
