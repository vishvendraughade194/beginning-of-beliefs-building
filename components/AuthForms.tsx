"use client";

import { useActionState } from "react";
import { loginChild, loginParent, registerParent } from "@/app/actions";
import type { ActionState } from "@/app/actions";

const empty: ActionState = {};

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerParent, empty);
  return (
    <form action={action} className="grid gap-3">
      <label className="grid gap-1 text-sm font-bold">
        Your name
        <input className="field" name="name" autoComplete="name" required />
      </label>
      <label className="grid gap-1 text-sm font-bold">
        Email
        <input className="field" name="email" type="email" autoComplete="email" required />
      </label>
      <label className="grid gap-1 text-sm font-bold">
        Password
        <input className="field" name="password" type="password" autoComplete="new-password" minLength={6} required />
      </label>
      {state.error && <p className="rounded-2xl bg-coral/15 px-3 py-2 text-sm font-bold">{state.error}</p>}
      <button className="btn btn-primary" disabled={pending} type="submit">
        {pending ? "Creating..." : "Create the family"}
      </button>
    </form>
  );
}

export function ParentLoginForm() {
  const [state, action, pending] = useActionState(loginParent, empty);
  return (
    <form action={action} className="grid gap-3">
      <label className="grid gap-1 text-sm font-bold">
        Email
        <input className="field" name="email" type="email" autoComplete="email" required />
      </label>
      <label className="grid gap-1 text-sm font-bold">
        Password
        <input className="field" name="password" type="password" autoComplete="current-password" required />
      </label>
      {state.error && <p className="rounded-2xl bg-coral/15 px-3 py-2 text-sm font-bold">{state.error}</p>}
      <button className="btn btn-primary" disabled={pending} type="submit">
        {pending ? "Checking..." : "Enter the parent desk"}
      </button>
    </form>
  );
}

export function ChildLoginForm() {
  const [state, action, pending] = useActionState(loginChild, empty);
  return (
    <form action={action} className="grid gap-3">
      <label className="grid gap-1 text-sm font-bold">
        Hero name
        <input className="field" name="hero" autoComplete="username" required />
      </label>
      <label className="grid gap-1 text-sm font-bold">
        Family code
        <input className="field uppercase" name="code" autoComplete="off" required />
      </label>
      <label className="grid gap-1 text-sm font-bold">
        Secret word
        <input className="field" name="password" type="password" autoComplete="current-password" required />
      </label>
      {state.error && <p className="rounded-2xl bg-coral/15 px-3 py-2 text-sm font-bold">{state.error}</p>}
      <button className="btn btn-gold" disabled={pending} type="submit">
        {pending ? "Opening the gate..." : "Start playing"}
      </button>
    </form>
  );
}
