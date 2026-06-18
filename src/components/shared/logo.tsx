import { cn } from "@/lib/utils";

/**
 * Ring-Sport wordmark with a geometric "ring corner" mark.
 * Swap the SVG mark for a real logo asset when available.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <span
        aria-hidden
        className="relative grid size-9 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-5"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* ring ropes / corner post motif */}
          <path d="M4 5h16" />
          <path d="M4 12h16" />
          <path d="M5 5v14" />
          <path d="M19 5v14" />
        </svg>
      </span>
      <span className="font-display text-lg leading-none tracking-wide">
        <span className="font-bold uppercase">Ring</span>
        <span className="text-primary font-bold">-</span>
        <span className="font-bold uppercase text-muted-foreground">Sport</span>
      </span>
    </span>
  );
}
