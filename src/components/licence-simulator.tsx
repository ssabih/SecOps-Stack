import { useEffect, useState } from "react";
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OutcomeLegend } from "@/components/outcome-legend";
import { cn } from "@/lib/utils";
import { attackSteps, autonomyLevels, costTone, outcomeMeta, stages, type Outcome } from "@/data/simulation";

const score: Record<Outcome, number> = { missed: 0, partial: 1, caught: 2, auto: 3 };

function OutcomeBadge({ o }: { o: Outcome }) {
  const m = outcomeMeta[o];
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium", m.badge)}>
      <span className={cn("size-1.5 rounded-full", m.dot)} aria-hidden="true" />
      {m.label}
    </span>
  );
}

export function LicenceSimulator() {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const stage = stages[i];
  const last = stages.length - 1;

  useEffect(() => {
    if (!playing) return;
    if (i >= last) {
      setPlaying(false);
      return;
    }
    const t = window.setTimeout(() => setI((v) => Math.min(last, v + 1)), 3500);
    return () => window.clearTimeout(t);
  }, [playing, i, last]);

  const cumulative = stages.slice(0, i + 1).reduce((n, s) => n + s.newFeatures.length, 0);
  const signalTotal = stages.slice(0, i + 1).reduce((n, s) => n + s.newSignals.length, 0);
  const prev = i > 0 ? stages[i - 1] : null;
  const counts = attackSteps.reduce(
    (acc, a) => {
      acc[stage.attack[a.id].outcome] += 1;
      return acc;
    },
    { missed: 0, partial: 0, caught: 0, auto: 0 } as Record<Outcome, number>,
  );

  return (
    <div className="space-y-5">
      <OutcomeLegend />
      {/* Stage track */}
      <section aria-labelledby="track-h" className="rounded-xl border border-border bg-card p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h3 id="track-h" className="text-sm font-semibold">Build-up path: licence, consumption, capability</h3>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => { setPlaying(false); setI(0); }} aria-label="Reset to baseline">
              <RotateCcw aria-hidden="true" /> Reset
            </Button>
            <Button variant="outline" size="sm" onClick={() => { setPlaying(false); setI((v) => Math.max(0, v - 1)); }} disabled={i === 0}>
              <SkipBack aria-hidden="true" /> Remove last
            </Button>
            <Button size="sm" onClick={() => { setPlaying(false); setI((v) => Math.min(last, v + 1)); }} disabled={i === last}>
              <SkipForward aria-hidden="true" /> Add next
            </Button>
            <Button
              variant="outline"
              size="sm"
              aria-pressed={playing}
              onClick={() => {
                if (!playing && i === last) setI(0);
                setPlaying((p) => !p);
              }}
            >
              {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
              {playing ? "Pause" : "Auto-play"}
            </Button>
          </div>
        </div>
        <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
          {stages.map((s, idx) => {
            const done = idx < i;
            const cur = idx === i;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => { setPlaying(false); setI(idx); }}
                  aria-current={cur ? "step" : undefined}
                  className={cn(
                    "flex h-full w-full flex-col rounded-lg border p-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    cur && "border-primary bg-primary text-primary-foreground",
                    done && "border-primary/50 bg-muted",
                    !cur && !done && "border-dashed border-border hover:border-foreground/40",
                  )}
                >
                  <span className="text-xs font-semibold">
                    {idx + 1}. {s.layer}
                    {done && <span className="sr-only"> (added)</span>}
                    {!cur && !done && <span className="sr-only"> (not added)</span>}
                  </span>
                  <span className="mt-0.5 text-xs leading-snug">{s.name}</span>
                  <span className={cn("mt-1.5 w-fit rounded border px-1.5 text-[11px] font-medium", cur ? "border-primary-foreground/60" : costTone[s.cost])}>{s.cost}</span>
                </button>
              </li>
            );
          })}
        </ol>
        <div className="mt-4 border-t border-border pt-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold">Response autonomy</span>
            <span className="font-semibold">{autonomyLevels[stage.autonomy]}</span>
          </div>
          <ol className="mt-2 grid grid-cols-6 gap-1" aria-label={`Response autonomy: ${autonomyLevels[stage.autonomy]}`}>
            {autonomyLevels.map((l, idx) => (
              <li key={l} className="text-center">
                <span className={cn("block h-2 rounded-full", idx <= stage.autonomy ? "bg-primary" : "bg-muted")} aria-hidden="true" />
                <span className={cn("mt-1 block text-[11px]", idx === stage.autonomy ? "font-semibold" : "text-foreground/75")}>{l}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        {/* Licence + features */}
        <section aria-labelledby="stage-h" aria-live="polite" className="rounded-xl border border-border bg-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">Stage {i + 1} of {stages.length}</p>
          <h3 id="stage-h" className="mt-1 text-xl font-semibold">{stage.name}</h3>
          <div className="mt-3 rounded-lg bg-muted p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold">{stage.licence}</p>
              <span className={cn("rounded border px-1.5 text-xs font-medium", costTone[stage.cost])}>{stage.cost}</span>
            </div>
            <p className="mt-1 text-sm">{stage.costNote}</p>
          </div>

          <div className="mt-4 flex items-baseline justify-between">
            <h4 className="text-sm font-semibold">{prev ? `New since “${prev.name}”` : "What you start with"}</h4>
            <p className="text-sm"><span className="text-lg font-semibold tabular-nums">{cumulative}</span> features in total</p>
          </div>
          <ul className="mt-2 space-y-1.5">
            {stage.newFeatures.map((f) => (
              <li key={f} className="flex items-start gap-2 text-sm">
                <span className="mt-0.5 rounded bg-green-700 px-1 text-[11px] font-bold leading-4 text-white" aria-hidden="true">+</span>
                <span><span className="sr-only">Added: </span>{f}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex items-baseline justify-between">
            <h4 className="text-sm font-semibold">New signals generated</h4>
            <p className="text-sm"><span className="text-lg font-semibold tabular-nums">{signalTotal}</span> signal sources in total</p>
          </div>
          <dl className="mt-2 divide-y divide-border rounded-lg border border-border">
            {stage.newSignals.map((sg) => (
              <div key={sg.name} className="grid gap-0.5 px-3 py-1.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] sm:gap-3">
                <dt className="font-mono text-xs font-semibold">{sg.name}</dt>
                <dd className="text-xs">{sg.what}</dd>
              </div>
            ))}
          </dl>

          <h4 className="mt-4 text-sm font-semibold">What the SOC sees</h4>
          <p className="mt-1 text-sm">{stage.queue}</p>
          <h4 className="mt-3 text-sm font-semibold">Analyst experience</h4>
          <p className="mt-1 text-sm">{stage.analyst}</p>

          {stage.stillMissing.length === 0 && (
            <div className="mt-4 rounded-lg border border-green-300 bg-green-50 p-3 text-sm text-green-950 dark:border-green-800 dark:bg-green-950 dark:text-green-100">
              <p className="font-semibold">Closed loop against AI-driven attackers</p>
              <p className="mt-1">Sensors see it → XDR correlates and disrupts → SIEM adds network and third-party context → agents triage, investigate, write detections and propose hardening → humans approve. Every stage of the attack has an owner.</p>
            </div>
          )}
          {stage.stillMissing.length > 0 && (
            <>
              <h4 className="mt-4 text-sm font-semibold">Still missing</h4>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {stage.stillMissing.map((m) => (
                  <span key={m} className="rounded-md border border-dashed border-border px-2 py-0.5 text-xs">{m}</span>
                ))}
              </div>
            </>
          )}
        </section>

        {/* Attack replay */}
        <section aria-labelledby="replay-h" className="rounded-xl border border-border bg-card p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 id="replay-h" className="text-base font-semibold">AI-driven attack, replayed</h3>
            <p className="text-xs" aria-live="polite">
              {(["auto", "caught", "partial", "missed"] as Outcome[])
                .filter((o) => counts[o] > 0)
                .map((o) => `${counts[o]} ${outcomeMeta[o].label.toLowerCase()}`)
                .join(" · ")}
            </p>
          </div>
          <ol className="relative mt-4 space-y-0">
            {attackSteps.map((a, idx) => {
              const r = stage.attack[a.id];
              const before = prev?.attack[a.id];
              const improved = before && score[r.outcome] > score[before.outcome];
              return (
                <li key={a.id} className="relative flex gap-3 pb-4 last:pb-0">
                  {idx < attackSteps.length - 1 && (
                    <span className="absolute left-[11px] top-6 h-[calc(100%-1.25rem)] w-px bg-border" aria-hidden="true" />
                  )}
                  <span
                    className={cn(
                      "relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white",
                      outcomeMeta[r.outcome].dot,
                    )}
                    aria-hidden="true"
                  >
                    {idx + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold">{a.label}</p>
                      <div className="flex items-center gap-1.5">
                        {improved && (
                          <span className="rounded border border-green-300 px-1.5 text-[11px] font-semibold text-green-800 dark:border-green-800 dark:text-green-200">
                            Improved
                          </span>
                        )}
                        <OutcomeBadge o={r.outcome} />
                      </div>
                    </div>
                    <p className="text-xs text-foreground/75">{a.detail}</p>
                    <p className="mt-1 text-sm">{r.note}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
      <p className="text-xs text-foreground/75">
        Illustrative, simplified path. Outcomes are qualitative, not measured; confirm SKUs, preview status and pricing for your tenant and region.
      </p>
    </div>
  );
}
