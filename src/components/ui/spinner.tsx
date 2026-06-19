import { Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

/** Accessible spinning loader. Use `label` to describe what is loading. */
export function Spinner({
  className,
  label = "Ładowanie…",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <span role="status" className="inline-flex items-center gap-2">
      <Loader2 className={cn("size-5 animate-spin text-primary", className)} />
      <span className="sr-only">{label}</span>
    </span>
  );
}
