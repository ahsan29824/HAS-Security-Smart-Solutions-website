"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { categoryFaqs, homeFaqs, type Faq } from "@/lib/faqs";
import { whatsappLink } from "@/lib/site";
import { Icon } from "./icons";

const allFaqs = [...homeFaqs, ...Object.values(categoryFaqs).flat()];
const topics = [["cctv", "CCTV cameras"], ["fire", "Fire alarm"], ["access", "Locks & attendance"], ["intercom", "Door phones"], ["pos", "POS"], ["gate", "Gates"], ["network", "Networking"]] as const;
const small = new Set("the and for you your can what which how does with have are when why who will much many need want is it do my of to in on or if a i we".split(" "));
const words = (text: string) => text.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !small.has(w)).map((w) => w.replace(/s$/, ""));

/** The saved answer that shares the most words with the question, or none if they have too little in common. */
function findAnswer(question: string): Faq | undefined {
  const asked = new Set(words(question));
  const scored = allFaqs.map((faq) => {
    const inQuestion = new Set(words(faq.q));
    const inAnswer = new Set(words(faq.a));
    return { faq, score: [...asked].reduce((sum, w) => sum + (inQuestion.has(w) ? 2 : inAnswer.has(w) ? 1 : 0), 0) };
  });
  const best = scored.reduce((a, b) => (b.score > a.score ? b : a));
  return best.score >= Math.max(2, asked.size) ? best.faq : undefined;
}

type Line = { id: number; question: string; answer?: string };

/** Ready answers about products, with WhatsApp for anything it cannot answer. No AI: it only shows our own FAQ text. */
export function AskUs() {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [topic, setTopic] = useState<string>();
  const [lines, setLines] = useState<Line[]>([]);
  const button = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const last = useRef<HTMLDivElement>(null);

  useEffect(() => { if (open) input.current?.focus({ preventScroll: true }); }, [open]);
  useEffect(() => { if (lines.length) list.current?.scrollTo({ top: (last.current?.offsetTop ?? 0) - 12 }); }, [lines]);

  const close = () => { setOpen(false); button.current?.focus({ preventScroll: true }); };
  const say = (question: string, answer?: string) => setLines((old) => [...old, { id: old.length, question, answer }]);
  const suggestions = (topic ? categoryFaqs[topic] : homeFaqs).filter((f) => !lines.some((l) => l.question === f.q));
  const chip = "rounded-full border px-3 py-1.5 text-sm transition-colors duration-200";

  if (hidden) return null;
  return (
    <>
      {!open && (
        <button type="button" aria-label="Hide the Ask HAS button" onClick={() => setHidden(true)} className="floating fixed right-2.5 bottom-[6.7rem] z-31 grid size-6 place-items-center rounded-full bg-silver text-coal-900 shadow hover:bg-white xl:right-3 xl:bottom-[7.4rem]"><Icon name="close" className="size-3" /></button>
      )}
      <button ref={button} type="button" aria-expanded={open} aria-controls="ask-us" aria-label="Ask about our products" onClick={() => setOpen(!open)} className="floating fixed right-4 bottom-18 z-30 flex size-12 items-center justify-center gap-2.5 rounded-full bg-[#3f4650] font-display font-semibold text-white shadow-lg shadow-coal-950/25 transition-colors duration-200 hover:bg-coal-900 xl:bottom-20 xl:w-auto xl:px-6">
        <Icon name={open ? "close" : "chat"} className="size-6" /><span className="max-xl:hidden">Ask HAS</span>
      </button>
      {open && (
        <section id="ask-us" aria-label="Ask about our products" onKeyDown={(e) => { if (e.key === "Escape") close(); }} className="menu-in fixed right-4 bottom-36 z-40 flex h-[min(32rem,100dvh-13rem)] w-[min(23rem,100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-xl shadow-coal-950/20">
          <div className="flex items-center justify-between gap-3 bg-coal-900 py-3 pr-2 pl-4 text-white">
            <div className="leading-snug"><h2 className="text-base">Ask HAS</h2><p className="text-sm text-white/75">Quick answers about our products</p></div>
            <button type="button" aria-label="Close" onClick={close} className="grid size-10 place-items-center rounded-full hover:bg-white/15"><Icon name="close" /></button>
          </div>
          <div ref={list} aria-live="polite" className="relative flex-1 space-y-3 overflow-y-auto overscroll-contain p-4 text-copy">
            <p className="w-fit max-w-[88%] rounded-2xl rounded-tl-sm bg-mist px-3.5 py-2.5">Assalam o Alaikum! Pick a topic, or type your question.</p>
            {lines.map((l) => (
              <div key={l.id} ref={l.id === lines.length - 1 ? last : undefined} className="space-y-3">
                <p className="ml-auto w-fit max-w-[88%] rounded-2xl rounded-tr-sm bg-coal-900 px-3.5 py-2.5 break-words text-white">{l.question}</p>
                <div className="w-fit max-w-[88%] rounded-2xl rounded-tl-sm bg-mist px-3.5 py-2.5">
                  {l.answer ?? <>I do not have a ready answer for this. <a href={whatsappLink(l.question)} target="_blank" rel="noopener" className="font-medium underline">Send it on WhatsApp</a> or <Link href="/shop" onClick={() => setOpen(false)} className="font-medium underline">open the shop</Link>.</>}
                </div>
              </div>
            ))}
            <div className="flex flex-wrap gap-2">
              {topics.map(([key, label]) => <button key={key} type="button" aria-pressed={topic === key} onClick={() => setTopic(topic === key ? undefined : key)} className={`${chip} ${topic === key ? "border-coal-900 bg-coal-900 text-white" : "border-line hover:border-coal-900"}`}>{label}</button>)}
            </div>
            <ul className="space-y-2">
              {suggestions.map((f) => <li key={f.q}><button type="button" onClick={() => say(f.q, f.a)} className="w-full rounded-lg border border-line px-3 py-2 text-left hover:border-coal-900">{f.q}</button></li>)}
            </ul>
          </div>
          <form
            className="flex gap-2 border-t border-line p-3"
            onSubmit={(e) => {
              e.preventDefault();
              const question = input.current?.value.trim();
              if (!question) return;
              say(question, findAnswer(question)?.a);
              if (input.current) input.current.value = "";
            }}
          >
            <input ref={input} aria-label="Your question" placeholder="Type your question..." maxLength={200} autoComplete="off" className="field min-w-0 flex-1" />
            <button type="submit" className="btn-dark px-4">Ask</button>
          </form>
        </section>
      )}
    </>
  );
}
