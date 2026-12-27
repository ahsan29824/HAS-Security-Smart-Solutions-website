import type { ComponentProps, ReactNode } from "react";

type Base = { label: string; name: string; error?: string; hint?: string; optional?: boolean };

function Wrap({ label, name, error, hint, optional, children }: Base & { children: ReactNode }) {
  return (
    <div>
      <label htmlFor={name} className="mb-1 block font-medium">{label}{optional && <span className="font-normal text-steel"> (optional)</span>}</label>
      {children}
      {hint && !error && <p id={`${name}-note`} className="mt-1 text-copy text-steel">{hint}</p>}
      {error && <p id={`${name}-note`} className="mt-1 text-copy text-danger">{error}</p>}
    </div>
  );
}

const aria = ({ name, error, hint, optional }: Base) => ({
  id: name, name, required: !optional, "aria-invalid": !!error, "aria-describedby": error || hint ? `${name}-note` : undefined,
});

export function TextField({ label, name, error, hint, optional, ...rest }: Base & ComponentProps<"input">) {
  const base = { label, name, error, hint, optional };
  return <Wrap {...base}><input {...aria(base)} className="field" {...rest} /></Wrap>;
}

export function TextArea({ label, name, error, hint, optional, ...rest }: Base & ComponentProps<"textarea">) {
  const base = { label, name, error, hint, optional };
  return <Wrap {...base}><textarea rows={4} {...aria(base)} className="field" {...rest} /></Wrap>;
}

export function SelectField({ label, name, error, hint, optional, children, ...rest }: Base & ComponentProps<"select">) {
  const base = { label, name, error, hint, optional };
  return <Wrap {...base}><select {...aria(base)} className="field" {...rest}>{children}</select></Wrap>;
}

export const FormError = ({ children }: { children?: ReactNode }) =>
  children ? <p role="alert" className="rounded-lg border border-danger/40 bg-danger/5 px-4 py-3 text-danger">{children}</p> : null;

/** Field values as plain text, ready for the API. Empty optional fields become null. */
export const formValues = (form: HTMLFormElement) =>
  Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, String(value).trim() || null]));
