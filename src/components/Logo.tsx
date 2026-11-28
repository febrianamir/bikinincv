import { cn } from "@/lib/utils"

/** The BikininCV wordmark: "Bikinin" in ink, "CV" set in the orange disc. */
export function Logo({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 text-lg font-extrabold tracking-tight",
        className
      )}
      aria-label="BikininCV"
    >
      <span aria-hidden>Bikinin</span>
      <span
        aria-hidden
        className="inline-flex size-[1.7em] items-center justify-center rounded-full bg-brand text-[0.82em] text-white"
      >
        CV
      </span>
    </span>
  )
}
