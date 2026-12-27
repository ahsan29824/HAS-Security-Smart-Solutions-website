"use client";

import Image from "next/image";
import { useRef, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { send } from "@/lib/client";
import { noBackend, productEmail, productWhatsapp, rupees, site } from "@/lib/site";
import type { Product } from "@/lib/types";
import { FormError, formValues, TextArea, TextField } from "./form";
import { Icon, WhatsAppIcon } from "./icons";

const option = "flex w-full items-center gap-3.5 rounded-xl border border-line p-3 text-left transition-colors duration-200 hover:border-navy-900 hover:bg-mist";
const badge = "grid size-12 shrink-0 place-items-center rounded-full";
const note = "block truncate text-copy font-normal text-steel";

/** "Inquire now" on a product. The customer picks WhatsApp, email or a call back. */
export function Inquire({ product: p, className = "btn-navy" }: { product: Product; className?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [shown, setShown] = useState(false);
  const [callBack, setCallBack] = useState(false);
  const [state, setState] = useState<{ busy?: boolean; done?: boolean; message?: string; errors?: Record<string, string> }>({});
  const errors = state.errors ?? {};
  const close = () => dialog.current?.close();

  function open() {
    if (state.done) setState({});
    setCallBack(false);
    flushSync(() => setShown(true));
    dialog.current?.showModal();
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const values = formValues(e.currentTarget);
    setState({ busy: true });
    const result = await send("POST", "/inquiries", { ...values, interest: p.name.slice(0, 180) });
    setState(result.ok ? { done: true } : { message: result.message, errors: result.errors });
  }

  return (
    <>
      <button type="button" onClick={open} aria-haspopup="dialog" className={className}><Icon name="chat" />Inquire now</button>
      {/* The form exists only while it is open, so a page full of products stays light. */}
      {shown && <dialog
        ref={dialog}
        aria-labelledby="inquire-title"
        onClose={() => setShown(false)}
        onClick={(e) => e.target === e.currentTarget && close()}
        className="sheet m-auto max-h-[92dvh] w-[min(29rem,calc(100vw-2rem))] overflow-y-auto rounded-2xl bg-white text-left backdrop:bg-navy-950/60 max-sm:mb-0 max-sm:w-full max-sm:max-w-none max-sm:rounded-b-none"
      >
        <div className="p-5 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <h2 id="inquire-title" className="text-2xl">{state.done ? "Request sent" : callBack ? "We will call you back" : "How should we talk?"}</h2>
            <button type="button" onClick={close} aria-label="Close" className="-mt-1.5 -mr-2 grid size-11 shrink-0 place-items-center rounded-full hover:bg-mist"><Icon name="close" /></button>
          </div>
          {!state.done && (
            <div className="mt-4 flex items-center gap-3.5 rounded-xl bg-[#f4f5f7] p-3">
              {p.images[0] && <Image src={p.images[0]} alt="" width={64} height={64} className="size-16 shrink-0 object-contain mix-blend-multiply" />}
              <p className="min-w-0 leading-snug font-medium">{p.name}{p.price !== null && <span className="block font-normal text-steel tabular-nums">{rupees(p.price)}</span>}</p>
            </div>
          )}
          {state.done ? (
            <div role="status" className="mt-2">
              <p>We will call you about the {p.name}. If it is urgent, call <a href={`tel:${site.phoneIntl}`} className="whitespace-nowrap text-link underline">{site.phone}</a>.</p>
              <button type="button" onClick={close} className="btn-navy mt-5 w-full">Back to the product</button>
            </div>
          ) : !callBack ? (
            <div className="mt-4 grid grid-cols-1 gap-2.5">
              <div className="flex gap-2.5">
                <a href={productWhatsapp(p)} target="_blank" rel="noopener" onClick={close} className={`${option} min-w-0 flex-1`}>
                  <span className={`${badge} bg-[#dff3e6] text-[#128c4a]`}><WhatsAppIcon className="size-6" /></span>
                  <span className="min-w-0 font-medium">WhatsApp<span className={note}>{site.phone}</span></span>
                </a>
                <a href={`tel:${site.phoneIntl}`} aria-label={`Call ${site.phone}`} className="flex w-19 shrink-0 flex-col items-center justify-center gap-1 rounded-xl bg-navy-900 text-copy font-medium text-white transition-colors duration-200 hover:bg-navy-950">
                  <Icon name="phone" className="size-5 text-gold-bright" />Call
                </a>
              </div>
              <a href={productEmail(p)} className={option}>
                <span className={`${badge} bg-gold-bright/30`}><Icon name="mail" className="size-6" /></span>
                <span className="min-w-0 font-medium">Email<span className={note}>{site.email}</span></span>
              </a>
              {!noBackend && <button type="button" onClick={() => setCallBack(true)} className={option}>
                <span className={`${badge} bg-mist`}><Icon name="phone" className="size-6" /></span>
                <span className="min-w-0 font-medium">Request a call<span className={note}>Leave your number and we call you</span></span>
              </button>}
            </div>
          ) : (
            <form onSubmit={submit} className="mt-4 grid gap-4">
              <TextField label="Name" name="name" autoComplete="name" maxLength={120} error={errors.name} />
              <TextField label="Phone" name="phone" type="tel" autoComplete="tel" placeholder="0300 1234567" error={errors.phone} />
              <TextArea label="Your question" name="message" rows={3} maxLength={3000} placeholder="For example: I need 4 of these with fitting" error={errors.message} />
              <div className="hidden" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
              <FormError>{Object.keys(errors).length === 0 && state.message}</FormError>
              <button disabled={state.busy} className="btn-gold w-full">{state.busy ? "Sending" : "Request a call"}</button>
            </form>
          )}
        </div>
      </dialog>}
    </>
  );
}
