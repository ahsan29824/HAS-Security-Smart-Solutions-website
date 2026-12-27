"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { send } from "@/lib/client";
import type { Customer } from "@/lib/types";
import { FormError, formValues, TextField } from "./form";

function useForm(path: string, onDone: (data: unknown) => void, method: "POST" | "PUT" = "POST") {
  const [state, setState] = useState<{ busy?: boolean; message?: string; errors?: Record<string, string> }>({});
  return {
    ...state,
    errors: state.errors ?? {},
    onSubmit: async (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const values = formValues(e.currentTarget);
      setState({ busy: true });
      const result = await send(method, path, values);
      setState(result.ok ? {} : { message: result.message, errors: result.errors });
      if (result.ok) onDone(result.data);
    },
  };
}

const Card = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="-mb-14 bg-mist py-10 sm:-mb-20 sm:py-20"><div className="shell"><div className="mx-auto max-w-md rounded-3xl bg-white p-6 shadow-xl shadow-navy-950/5 sm:p-10"><h1 className="mb-6 text-3xl">{title}</h1>{children}</div></div></div>
);

/** Only paths on this website, so a crafted link cannot send people elsewhere after login. */
const safeNext = (next?: string) => (next && /^\/(?![/\\])/.test(next) ? next : "/account");

function useEnter(next?: string) {
  const router = useRouter();
  return () => { router.replace(safeNext(next)); router.refresh(); };
}

export function LoginForm({ next }: { next?: string }) {
  const form = useForm("/auth/login", useEnter(next));
  return (
    <Card title="Log in">
      <form onSubmit={form.onSubmit} className="space-y-5">
        <TextField label="Email or phone" name="login" autoComplete="username" />
        <TextField label="Password" name="password" type="password" autoComplete="current-password" />
        <FormError>{form.message}</FormError>
        <button disabled={form.busy} className="btn-gold w-full">{form.busy ? "Logging in" : "Log in"}</button>
      </form>
      <p className="mt-5"><Link href="/forgot-password" className="text-link underline">Forgot your password?</Link></p>
      <p className="mt-2">New here? <Link href={`/register${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="text-link underline">Create an account</Link></p>
    </Card>
  );
}

export function RegisterForm({ next }: { next?: string }) {
  const form = useForm("/auth/register", useEnter(next));
  return (
    <Card title="Create an account">
      <form onSubmit={form.onSubmit} className="space-y-5">
        <TextField label="Full name" name="name" autoComplete="name" maxLength={120} error={form.errors.name} />
        <TextField label="Email" name="email" type="email" autoComplete="email" error={form.errors.email} />
        <TextField label="Phone" name="phone" type="tel" autoComplete="tel" placeholder="0300 1234567" error={form.errors.phone} />
        <TextField label="Password" name="password" type="password" autoComplete="new-password" minLength={8} hint="At least 8 characters." error={form.errors.password} />
        <TextField label="Repeat password" name="password_confirmation" type="password" autoComplete="new-password" minLength={8} />
        <FormError>{form.message}</FormError>
        <button disabled={form.busy} className="btn-gold w-full">{form.busy ? "Creating account" : "Create account"}</button>
      </form>
      <p className="mt-5">Already have an account? <Link href="/login" className="text-link underline">Log in</Link></p>
    </Card>
  );
}

export function ForgotForm() {
  const [sent, setSent] = useState(false);
  const form = useForm("/auth/forgot-password", () => setSent(true));
  return (
    <Card title="Reset your password">
      {sent ? <p role="status">If this email has an account, a reset link is on its way. Check your spam folder too.</p> : (
        <form onSubmit={form.onSubmit} className="space-y-5">
          <TextField label="Email" name="email" type="email" autoComplete="email" error={form.errors.email} hint="We will send you a link to choose a new password." />
          <FormError>{form.message}</FormError>
          <button disabled={form.busy} className="btn-gold w-full">{form.busy ? "Sending" : "Send reset link"}</button>
        </form>
      )}
    </Card>
  );
}

export function ResetForm({ token, email }: { token: string; email: string }) {
  const [done, setDone] = useState(false);
  const form = useForm("/auth/reset-password", () => setDone(true));
  return (
    <Card title="Choose a new password">
      {done ? <><p role="status">Password changed.</p><Link href="/login" className="btn-gold mt-5">Log in</Link></> : (
        <form onSubmit={form.onSubmit} className="space-y-5">
          <input type="hidden" name="token" value={token} /><input type="hidden" name="email" value={email} />
          <TextField label="New password" name="password" type="password" autoComplete="new-password" minLength={8} hint="At least 8 characters." error={form.errors.password} />
          <TextField label="Repeat password" name="password_confirmation" type="password" autoComplete="new-password" minLength={8} />
          <FormError>{form.message}</FormError>
          <button disabled={form.busy} className="btn-gold w-full">{form.busy ? "Saving" : "Save password"}</button>
        </form>
      )}
    </Card>
  );
}

export function ProfileForm({ customer }: { customer: Customer }) {
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const form = useForm("/auth/me", () => { setSaved(true); router.refresh(); }, "PUT");
  return (
    <form onSubmit={form.onSubmit} onChange={() => setSaved(false)} className="space-y-4">
      <TextField label="Full name" name="name" defaultValue={customer.name} autoComplete="name" error={form.errors.name} />
      <TextField label="Phone" name="phone" type="tel" defaultValue={customer.phone} autoComplete="tel" error={form.errors.phone} />
      <TextField label="Address" name="address" optional defaultValue={customer.address ?? ""} autoComplete="street-address" error={form.errors.address} />
      <TextField label="City" name="city" optional defaultValue={customer.city ?? ""} autoComplete="address-level2" error={form.errors.city} />
      <FormError>{form.message}</FormError>
      <button disabled={form.busy} className="btn-navy">{form.busy ? "Saving" : "Save details"}</button>
      {saved && <span role="status" className="ml-4 font-medium text-[#0f7a40]">Details saved</span>}
    </form>
  );
}

export function LogoutButton() {
  const router = useRouter();
  return <button type="button" onClick={async () => { await send("POST", "/auth/logout"); router.replace("/"); router.refresh(); }} className="btn-line">Log out</button>;
}
