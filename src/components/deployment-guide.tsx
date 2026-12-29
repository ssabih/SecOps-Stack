import { useMemo, useState } from "react";
import { Check, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { costTone } from "@/data/simulation";
import { phases } from "@/data/deploy";

function List({ title, items }: { title: string; items: string[] }) {
  return (
    <section>
      <h4 className="text-xs font-semibold uppercase tracking-wide text-foreground/75">{title}</h4>
      <ul className="mt-1.5 space-y-1 text-sm">
        {items.map((t) => (
          <li key={t} className="flex gap-2"><span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-foreground/60" />{t}</li>
        ))}
      </ul>
    </section>
  );
}

export function DeploymentGuide() {
  const [idx, setIdx] = useState(0);
  const [done, setDone] = useState<Set<string>>(new Set());
  const phase = phases[idx];
  const total = useMemo(() => phases.reduce((n, p) => n + p.tasks.length, 0), []);
  const phaseDone = (i: number) => phases[i].tasks.filter((t) => done.has(t.id)).length;

  const toggle = (id: string) =>
    setDone((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const pct = Math.round((done.size / total) * 100);

  return (
    <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
      <nav aria-label="Rollout phases" className="rounded-xl border border-border bg-card p-3">
        <div className="mb-3 px-1">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold">Rollout progress</span>
            <span>{done.size} of {total} tasks</span>
          </div>
          <div className="mt-1.5 h-2 rounded-full bg-muted" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Rollout progress">
            <div className="h-2 rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <ol className="space-y-1">
          {phases.map((p, i) => {
            const d = phaseDone(i);
            const complete = d === p.tasks.length;
            return (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => setIdx(i)}
                  aria-current={i === idx ? "step" : undefined}
                  className={cn(
                    "flex w-full items-start gap-2.5 rounded-lg px-2 py-2 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    i === idx ? "bg-primary text-primary-foreground" : "hover:bg-muted",
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold",
                      complete ? "border-transparent bg-green-700 text-white" : i === idx ? "border-primary-foreground/70" : "border-border",
                    )}
                    aria-hidden="true"
                  >
                    {complete ? <Check className="size-3" /> : i}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-medium leading-snug">{p.title}</span>
                    <span className={cn("block text-xs", i === idx ? "text-primary-foreground/85" : "text-foreground/70")}>
                      {p.component} · {d}/{p.tasks.length}{complete ? " (complete)" : ""}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <Button variant="ghost" size="sm" className="mt-2 w-full" onClick={() => setDone(new Set())} disabled={done.size === 0}>
          <RotateCcw aria-hidden="true" /> Clear checklist
        </Button>
      </nav>

      <article aria-labelledby="phase-h" className="space-y-4">
        <header className="rounded-xl border border-border bg-card p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-foreground/70">Phase {idx} of {phases.length - 1}</p>
              <h3 id="phase-h" className="text-lg font-semibold">{phase.title}: {phase.component}</h3>
            </div>
            <span className={cn("rounded border px-2 py-0.5 text-xs font-medium", costTone[phase.cost])}>{phase.cost}</span>
          </div>
          <p className="mt-2 text-sm">{phase.whatItDoes}</p>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <div className="rounded-lg bg-muted p-3 text-sm">
              <p className="text-xs font-semibold">Against AI-driven attackers</p>
              <p className="mt-1">{phase.aiThreatValue}</p>
            </div>
            <div className="rounded-lg bg-muted p-3 text-sm">
              <p className="text-xs font-semibold">Licence / cost</p>
              <p className="mt-1">{phase.costNote}</p>
            </div>
          </div>
        </header>

        <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
          <section aria-labelledby="tasks-h" className="rounded-xl border border-border bg-card p-4">
            <h4 id="tasks-h" className="text-sm font-semibold">Deploy steps ({phaseDone(idx)} of {phase.tasks.length} done)</h4>
            <ul className="mt-3 space-y-2">
              {phase.tasks.map((t, n) => {
                const checked = done.has(t.id);
                return (
                  <li key={t.id} className={cn("flex gap-3 rounded-lg border p-3", checked ? "border-green-700/40 bg-green-50 dark:bg-green-950/40" : "border-border")}>
                    <Checkbox id={`t-${t.id}`} checked={checked} onCheckedChange={() => toggle(t.id)} className="mt-0.5" />
                    <label htmlFor={`t-${t.id}`} className="cursor-pointer text-sm">
                      <span className={cn("block font-medium", checked && "line-through decoration-foreground/50")}>{n + 1}. {t.text}</span>
                      <span className="block text-foreground/75">{t.why}</span>
                    </label>
                  </li>
                );
              })}
            </ul>

            <h4 className="mt-5 text-sm font-semibold">Check it works</h4>
            <ul className="mt-2 space-y-2">
              {phase.validate.map((v) => (
                <li key={v.text} className="text-sm">
                  <p>{v.text}</p>
                  {v.query && (
                    <pre className="mt-1.5 overflow-x-auto rounded-md bg-muted p-2.5 font-mono text-xs" aria-label="Sample query"><code>{v.query}</code></pre>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <aside className="space-y-4 rounded-xl border border-border bg-card p-4" aria-label="Phase details">
            <List title="Before you start" items={phase.prerequisites} />
            <List title="Roles needed" items={phase.roles} />
            <section>
              <h4 className="text-xs font-semibold uppercase tracking-wide text-foreground/75">Signals this phase generates</h4>
              <ul className="mt-1.5 flex flex-wrap gap-1.5">
                {phase.signals.map((s) => (
                  <li key={s} className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[11px]">{s}</li>
                ))}
              </ul>
            </section>
            <section>
              <h4 className="text-xs font-semibold uppercase tracking-wide text-foreground/75">Where you stand after this</h4>
              <p className="mt-1.5 text-sm">{phase.unlocksNext}</p>
            </section>
          </aside>
        </div>

        <div className="flex items-center justify-between">
          <Button variant="outline" size="sm" onClick={() => setIdx((v) => Math.max(0, v - 1))} disabled={idx === 0}>
            <ChevronLeft aria-hidden="true" /> Previous phase
          </Button>
          <Button size="sm" onClick={() => setIdx((v) => Math.min(phases.length - 1, v + 1))} disabled={idx === phases.length - 1}>
            Next phase <ChevronRight aria-hidden="true" />
          </Button>
        </div>
        <p className="text-xs text-foreground/70">
          Reference guidance from Microsoft public documentation. Checklist ticks are kept for this session only. Confirm licence terms, prices and preview status before a change window.
        </p>
      </article>
    </div>
  );
}
