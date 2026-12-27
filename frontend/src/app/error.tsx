"use client";

import { Trouble } from "@/components/trouble";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return <Trouble retry={retry} />;
}
