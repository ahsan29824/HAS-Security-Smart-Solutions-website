import Image from "next/image";
import type { ReactNode } from "react";

/** A page with nothing to list yet: what happened, and where to go next. */
export function EmptyState({ photo, title, heading: Heading = "h2", text, children }: { photo: string; title: string; heading?: "h1" | "h2"; text: string; children: ReactNode }) {
  return (
    <div className="shell flex flex-col items-center py-12 text-center sm:py-16">
      <span className="grid size-40 place-items-center rounded-full bg-[#e8eaea] p-7 ring-[14px] ring-mist sm:size-48">
        <Image src={`/cutouts/${photo}.webp`} alt="" width={260} height={260} className="size-full min-h-0 object-contain" />
      </span>
      <Heading className="mt-9 text-2xl sm:text-3xl">{title}</Heading>
      <p className="mt-2 max-w-[48ch] text-steel">{text}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>
    </div>
  );
}
