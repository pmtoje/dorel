"use client";

import { useActionState, useState } from "react";
import { login } from "../actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);
  const [email, setEmail] = useState("");
  return (
    <form action={action} className="fields">
      <label>
        Email
        <input name="email" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label>Password<input name="password" type="password" required autoComplete="current-password" /></label>
      {state?.error && <p className="error">{state.error}</p>}
      <button className="btn primary wide" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
