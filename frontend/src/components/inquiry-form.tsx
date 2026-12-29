"use client";

import Link from "next/link";
import { useState, type FormEvent, type ReactNode } from "react";
import { send } from "@/lib/client";
import { site } from "@/lib/site";
import { BuyBox } from "./buy-box";
import { FormError, SelectField, TextArea, TextField } from "./form";

type Props = {
  categories?: string[]; interest?: string;
  /** Subject for forms that ask their own questions in `children`. The "What do you need?" list is then left out. */
  subject?: string;
  /** Extra fields. Each answer is added to the message as "name: answer", so the field name is what the shop owner reads. */
  children?: ReactNode;
  messageLabel?: string; placeholder?: string; button?: string; done?: string;
};

const OWN_FIELDS = ["name", "phone", "email", "area", "interest", "message", "website"];

/** The API stores a fixed set of fields, so extra answers go at the top of the message. */
function answers(form: HTMLFormElement, subject?: string) {
  const data = new FormData(form);
  const text = (key: string) => String(data.get(key) ?? "").trim() || null;
  const values = Object.fromEntries(OWN_FIELDS.map((key) => [key, text(key)]));
  const extra = [...new Set(data.keys())].filter((key) => !OWN_FIELDS.includes(key))
    .map((key) => [key, data.getAll(key).map((v) => String(v).trim()).filter(Boolean).join(", ")])
    .filter(([, value]) => value).map(([key, value]) => `${key}: ${value}`);
  if (subject) values.interest = subject;
  if (extra.length > 0 && values.message) values.message = `${extra.join("\n")}\n\n${values.message}`;
  return values;
}

export function InquiryForm({ categories = [], interest = "", subject, children, messageLabel = "Message", placeholder = "For example: 6 cameras for a two-storey house", button = "Request free survey", done = "We will call you to fix a time." }: Props) {
  const [state, setState] = useState<{ busy?: boolean; done?: boolean; message?: string; errors?: Record<string, string> }>({});
  const errors = state.errors ?? {};
  const options = interest && !categories.includes(interest) ? [interest, ...categories] : categories;

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setState({ busy: true });
    const result = await send("POST", "/inquiries", answers(form, subject));
    setState(result.ok ? { done: true } : { message: result.message, errors: result.errors });
  }

  if (state.done) {
    return (
      <div ref={(el) => el?.scrollIntoView({ block: "center" })} role="status" className="self-start rounded-xl border border-line bg-mist p-7">
        <h2 className="text-2xl">Request received</h2>
        <p className="mt-2">{done} If it is urgent, call <a href={`tel:${site.phoneIntl}`} className="text-link underline">{site.phone}</a>.</p>
        <button type="button" onClick={() => setState({})} className="btn-line mt-5">Send another request</button>
      </div>
    );
  }

  return (
    <BuyBox>
      <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2" noValidate={false}>
        <TextField label="Name" name="name" autoComplete="name" maxLength={120} error={errors.name} />
        <TextField label="Phone" name="phone" type="tel" autoComplete="tel" placeholder="0300 1234567" error={errors.phone} />
        <TextField label="Email" name="email" type="email" autoComplete="email" optional error={errors.email} />
        <TextField label="City or area" name="area" maxLength={120} placeholder="Gulshan-e-Iqbal, Karachi" optional error={errors.area} />
        {children}
        {!subject && (
          <div className="sm:col-span-2">
            <SelectField label="What do you need?" name="interest" defaultValue={interest} error={errors.interest}>
              <option value="" disabled>Choose a service or product</option>
              {options.map((o) => <option key={o}>{o}</option>)}
              <option>Something else</option>
            </SelectField>
          </div>
        )}
        <div className="sm:col-span-2"><TextArea label={messageLabel} name="message" maxLength={2400} placeholder={placeholder} error={errors.message} /></div>
        <div className="hidden" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
        <div className="space-y-4 sm:col-span-2">
          <FormError>{state.message}</FormError>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <button disabled={state.busy} className="btn-dark w-full sm:w-auto">{state.busy ? "Sending" : button}</button>
            <p className="text-copy text-steel">We use these details only to answer you. <Link href="/privacy" className="text-link underline">Privacy policy</Link></p>
          </div>
        </div>
      </form>
    </BuyBox>
  );
}
