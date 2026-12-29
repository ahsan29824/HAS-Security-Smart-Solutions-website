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

/** A group of tick boxes or, with `single`, of options where only one can be chosen. */
export function ChoiceField({ label, name, options, single = false, chosen = [] }: { label: string; name: string; options: string[]; single?: boolean; chosen?: string[] }) {
  return (
    <fieldset>
      <legend className="mb-2 font-medium">{label}</legend>
      <div className="flex flex-wrap gap-2.5">
        {options.map((o) => (
          <label key={o} className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-[#8c9393] bg-white px-3.5 py-2.5 leading-snug transition-colors duration-200 hover:border-coal-900 has-checked:border-coal-900 has-checked:bg-mist has-focus-visible:outline-3 has-focus-visible:outline-focus">
            <input type={single ? "radio" : "checkbox"} name={name} value={o} defaultChecked={chosen.includes(o)} required={single} className="size-4.5 shrink-0 accent-coal-900 outline-none" />{o}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
