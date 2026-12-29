import { cn } from "@/lib/utils";
import { outcomeMeta, type Outcome } from "@/data/simulation";

const meaning: Record<Outcome, string> = {
  missed: "Nothing in the stack detects it",
  partial: "Detected as a separate alert; someone joins the dots by hand",
  caught: "Detected and joined to the same incident as the rest of the attack; no automatic action on this step",
  auto: "Detected, joined and acted on without a human",
};

export function OutcomeLegend() {
  return (
    <section aria-label="What the badges mean" className="rounded-xl border border-border bg-card p-3">
      <dl className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
        {(["missed", "partial", "caught", "auto"] as Outcome[]).map((o) => (
          <div key={o} className="flex items-start gap-2 text-xs">
            <dt className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 font-medium", outcomeMeta[o].badge)}>
              <span className={cn("size-1.5 rounded-full", outcomeMeta[o].dot)} aria-hidden="true" />
              {outcomeMeta[o].label}
            </dt>
            <dd className="text-foreground/80">{meaning[o]}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
