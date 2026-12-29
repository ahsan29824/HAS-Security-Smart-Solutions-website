"use client";

import { useState } from "react";

const qualities = [{ label: "2MP (1080p)", mbps: 2 }, { label: "4MP", mbps: 4 }, { label: "8MP (4K)", mbps: 8 }];
const disks = [1, 2, 4, 6, 8, 10, 12, 16];

/** One megabit per second fills 10.8 GB in a day. The rates are usual ones for H.265 video recorded day and night. */
const terabytes = (cameras: number, mbps: number, days: number) => (cameras * mbps * 10.8 * days) / 1000;

export function StorageCalculator() {
  const [cameras, setCameras] = useState(8);
  const [days, setDays] = useState(15);
  const [mbps, setMbps] = useState(2);
  const need = terabytes(cameras, mbps, days);
  const disk = disks.find((d) => d >= need);
  return (
    <div className="mt-6 grid overflow-hidden rounded-xl border border-line md:grid-cols-[1.5fr_1fr]">
      <div className="space-y-6 p-5 sm:p-7">
        <Slider label="Cameras" value={cameras} max={32} onChange={setCameras} />
        <Slider label="Days to keep" value={days} max={60} onChange={setDays} />
        <fieldset>
          <legend className="mb-2 font-medium">Picture quality</legend>
          <div className="grid grid-cols-3 gap-2">
            {qualities.map((q) => (
              <label key={q.mbps} className="grid cursor-pointer place-items-center rounded-lg border border-line px-1.5 py-2.5 text-center text-copy leading-snug transition-colors duration-200 hover:border-coal-900 has-checked:border-coal-900 has-checked:bg-coal-900 has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus">
                <input type="radio" name="quality" checked={mbps === q.mbps} onChange={() => setMbps(q.mbps)} className="sr-only" />{q.label}
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <div className="flex flex-col justify-center bg-coal-900 p-6 text-white sm:p-8" role="status">
        <p className="text-white/75">Hard disk you need</p>
        <p className="mt-1 font-display text-4xl font-semibold tabular-nums sm:text-5xl">{disk ? `${disk} TB` : `${Math.ceil(need / 16)} x 16 TB`}</p>
        <p className="mt-3 text-white/75">Your recording needs about {need < 1 ? `${Math.round(need * 1000)} GB` : `${need.toFixed(1)} TB`}.{disk ? "" : " Talk to us about a recorder that holds several disks."}</p>
      </div>
      <p className="border-t border-line bg-mist px-5 py-3 text-copy text-steel sm:px-7 md:col-span-2">An estimate for H.265 video recorded day and night. Recording only on movement needs less. Your recorder also has a limit on disk size, so check with us before you buy.</p>
    </div>
  );
}

function Slider({ label, value, max, onChange }: { label: string; value: number; max: number; onChange: (n: number) => void }) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between font-medium">{label}<span className="font-display text-xl tabular-nums">{value}</span></span>
      <input type="range" min={1} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-2 h-6 w-full cursor-pointer accent-coal-900" />
    </label>
  );
}
