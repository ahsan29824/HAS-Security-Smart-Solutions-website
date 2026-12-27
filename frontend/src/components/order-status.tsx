import type { OrderStatus } from "@/lib/types";
import { Icon } from "./icons";

const steps: OrderStatus[] = ["pending", "confirmed", "dispatched", "completed"];
const label = (s: string) => s[0].toUpperCase() + s.slice(1);

export function StatusBadge({ status }: { status: OrderStatus }) {
  const color = status === "completed" ? "bg-[#0f7a40] text-white" : status === "cancelled" ? "bg-danger text-white" : "bg-gold-bright text-navy-950";
  return <span className={`rounded px-2.5 py-1 leading-none font-semibold ${color}`}>{label(status)}</span>;
}

export function StatusSteps({ status }: { status: OrderStatus }) {
  if (status === "cancelled") return <p className="mt-6">This order was cancelled. Contact us if that is a mistake.</p>;
  const reached = steps.indexOf(status);
  return (
    <ol className="mt-7 grid grid-cols-4">
      {steps.map((s, i) => (
        <li key={s} aria-current={i === reached ? "step" : undefined} className={`border-t-4 pt-2 text-copy sm:text-base ${i <= reached ? "border-gold font-semibold" : "border-line text-steel"}`}>
          <span className="flex items-center gap-1">{i <= reached && <Icon name="check" className="hidden size-4 sm:block" />}{label(s)}</span>
        </li>
      ))}
    </ol>
  );
}
