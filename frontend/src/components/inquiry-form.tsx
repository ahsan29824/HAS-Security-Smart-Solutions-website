"use client";

import { useState, type FormEvent } from "react";
import { send } from "@/lib/client";
import { noBackend, site, whatsappLink } from "@/lib/site";
import { FormError, formValues, SelectField, TextArea, TextField } from "./form";

export function InquiryForm({ categories, interest }: { categories: string[]; interest: string }) {
  const [state, setState] = useState<{ busy?: boolean; done?: boolean; message?: string; errors?: Record<string, string> }>({});
  const errors = state.errors ?? {};
  const options = interest && !categories.includes(interest) ? [interest, ...categories] : categories;

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const values = formValues(e.currentTarget);
    if (noBackend) {
      const lines = ["name", "phone", "email", "area", "interest", "message"]
        .flatMap((key) => (values[key] ? [`${key[0].toUpperCase()}${key.slice(1)}: ${values[key]}`] : []));
      window.open(whatsappLink(`Assalam o Alaikum, I want a free site survey.\n${lines.join("\n")}`), "_blank", "noopener");
      return setState({ done: true });
    }
    setState({ busy: true });
    const result = await send("POST", "/inquiries", values);
    setState(result.ok ? { done: true } : { message: result.message, errors: result.errors });
  }

  if (state.done) {
    return (
      <div ref={(el) => el?.scrollIntoView({ block: "center" })} role="status" className="self-start rounded-xl border border-line bg-mist p-7">
        <h2 className="text-2xl">{noBackend ? "Press send in WhatsApp" : "Request received"}</h2>
        <p className="mt-2">{noBackend ? "Your details are filled in there. Once you send them, we will call you to fix a time." : "We will call you to fix a time."} If it is urgent, call <a href={`tel:${site.phoneIntl}`} className="text-link underline">{site.phone}</a>.</p>
        <button type="button" onClick={() => setState({})} className="btn-line mt-5">Send another request</button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2" noValidate={false}>
      <TextField label="Name" name="name" autoComplete="name" maxLength={120} error={errors.name} />
      <TextField label="Phone" name="phone" type="tel" autoComplete="tel" placeholder="0300 1234567" error={errors.phone} />
      <TextField label="Email" name="email" type="email" autoComplete="email" optional error={errors.email} />
      <TextField label="City or area" name="area" maxLength={120} placeholder="Gulshan-e-Iqbal, Karachi" optional error={errors.area} />
      <div className="sm:col-span-2">
        <SelectField label="What do you need?" name="interest" defaultValue={interest} error={errors.interest}>
          <option value="" disabled>Choose a service or product</option>
          {options.map((o) => <option key={o}>{o}</option>)}
          <option>Something else</option>
        </SelectField>
      </div>
      <div className="sm:col-span-2"><TextArea label="Message" name="message" maxLength={3000} placeholder="For example: 6 cameras for a two-storey house" error={errors.message} /></div>
      <div className="hidden" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div className="space-y-4 sm:col-span-2">
        <FormError>{state.message}</FormError>
        <button disabled={state.busy} className="btn-gold w-full sm:w-auto">{state.busy ? "Sending" : noBackend ? "Send on WhatsApp" : "Request free survey"}</button>
      </div>
    </form>
  );
}
