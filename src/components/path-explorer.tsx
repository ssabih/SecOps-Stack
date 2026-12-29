import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { OutcomeLegend } from "@/components/outcome-legend";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { autonomyLevels, costTone, outcomeMeta, stages, type Outcome } from "@/data/simulation";
import { billFor, pathComponents, presets, scenarios, type PathId } from "@/data/paths";

const rank: Record<Outcome, number> = { missed: 0, partial: 1, caught: 2, auto: 3 };
const nameOf = (id: PathId) => pathComponents.find((c) => c.id === id)?.name ?? id;

function autonomy(on: Set<PathId>): number {
  if (on.has("perception")) return 5;
  if (on.has("copilot") && (on.has("mdo") || on.has("mdi") || on.has("mdca") || on.has("workspace"))) return 4;
  if (on.has("workspace") || on.has("isoc")) return 3;
  if (on.has("edr")) return 2;
  return 1;
}

export function PathExplorer() {
  const [on, setOn] = useState<Set<PathId>>(new Set(presets[1].on));
  const [scenarioId, setScenarioId] = useState(scenarios[0].id);
  const scenario = scenarios.find((x) => x.id === scenarioId) ?? scenarios[0];

  const toggle = (id: PathId) =>
    setOn((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        // switch off anything that depends on it
        let changed = true;
        while (changed) {
          changed = false;
          for (const c of pathComponents) if (next.has(c.id) && c.requires.some((r) => !next.has(r))) { next.delete(c.id); changed = true; }
        }
      } else {
        next.add(id);
        pathComponents.find((c) => c.id === id)?.requires.forEach((r) => next.add(r));
      }
      return next;
    });

  const results = useMemo(
    () =>
      scenario.steps.map((s) => {
        let best: { outcome: Outcome; note: string } = { outcome: "missed", note: "Not seen by anything you have" };
        for (const r of scenario.rules[s.id] ?? []) {
          if (r.needs.every((n) => on.has(n)) && rank[r.outcome] >= rank[best.outcome]) best = r;
        }
        return { step: s, ...best };
      }),
    [on, scenario],
  );
  const bill = billFor(on);
  const counts = results.reduce((a, r) => ({ ...a, [r.outcome]: a[r.outcome] + 1 }), { missed: 0, partial: 0, caught: 0, auto: 0 } as Record<Outcome, number>);
  const level = autonomy(on);
  const off = pathComponents.filter((c) => !on.has(c.id));
  const active = presets.find((p) => p.on.length === on.size && p.on.every((x) => on.has(x)));
  const activePreset = active?.name;

  return (
    <div className="space-y-5">
      <section aria-labelledby="pick-h" className="rounded-xl border border-border bg-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="pick-h" className="text-sm font-semibold">1. Pick a path, or switch components on and off</h3>
          <span className="text-xs text-foreground/75">Switching one off also switches off anything that depends on it.</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Preset paths">
          {presets.map((p) => (
            <Button key={p.name} size="sm" variant={activePreset === p.name ? "default" : "outline"} aria-pressed={activePreset === p.name} onClick={() => setOn(new Set(p.on))}>
              {p.name}
            </Button>
          ))}
        </div>
        <p className="mt-2 text-sm"><span className="font-semibold">Licence: </span>{active ? active.licence : "Custom combination. See what you'd buy below."}</p>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {pathComponents.map((c) => {
            const checked = on.has(c.id);
            return (
              <li key={c.id}>
                <label
                  htmlFor={`pc-${c.id}`}
                  className={cn("flex h-full cursor-pointer flex-col gap-1.5 rounded-lg border p-2.5 text-sm", checked ? "border-primary bg-primary/5" : "border-dashed border-border")}
                >
                  <span className="flex items-start gap-2">
                    <Checkbox id={`pc-${c.id}`} checked={checked} onCheckedChange={() => toggle(c.id)} className="mt-0.5" />
                    <span className="font-medium leading-snug">{c.name}</span>
                  </span>
                  <span className="text-xs text-foreground/75">{c.role}</span>
                  <span className={cn("mt-auto w-fit rounded border px-1.5 text-[11px] font-medium", costTone[c.cost])}>{c.cost}</span>
                  {c.requires.length > 0 && <span className="text-[11px] text-foreground/70">Needs: {c.requires.map(nameOf).join(", ")}</span>}
                </label>
              </li>
            );
          })}
        </ul>
      </section>

      <OutcomeLegend />

      <section aria-labelledby="result-h" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5" aria-live="polite">
        <h3 id="result-h" className="sr-only">Result for this path</h3>
        {(["auto", "caught", "partial", "missed"] as Outcome[]).map((o) => (
          <div key={o} className={cn("rounded-xl border p-3", outcomeMeta[o].badge)}>
            <p className="text-2xl font-semibold">{counts[o]}<span className="text-sm font-normal"> of {scenario.steps.length}</span></p>
            <p className="text-xs font-medium">attack steps {outcomeMeta[o].label.toLowerCase()}</p>
          </div>
        ))}
        <div className="rounded-xl border border-border bg-card p-3">
          <p className="text-2xl font-semibold">{autonomyLevels[level]}</p>
          <p className="text-xs font-medium">highest response autonomy</p>
        </div>
      </section>

      <section aria-labelledby="bill-h" className="rounded-xl border border-border bg-card p-4">
        <h3 id="bill-h" className="text-sm font-semibold">What you'd buy for this path</h3>
        <dl className="mt-3 grid gap-3 md:grid-cols-3">
          {bill.map((b) => (
            <div key={b.label} className="rounded-lg bg-muted p-3">
              <dt className="text-xs font-semibold">{b.label}</dt>
              <dd className="mt-1">
                <ul className="space-y-1 text-sm">{b.items.map((i) => <li key={i}>{i}</li>)}</ul>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="grid gap-5 xl:grid-cols-[1fr_420px]">
        <section aria-labelledby="miss-h" className="rounded-xl border border-border bg-card p-4">
          <h3 id="miss-h" className="text-sm font-semibold">2. What you miss on this path</h3>
          {off.length === 0 ? (
            <p className="mt-3 rounded-lg bg-green-50 p-3 text-sm text-green-950 dark:bg-green-950/50 dark:text-green-100">
              Nothing switched off: every layer from sensor to agent is in place. The remaining work is operating it: tune, test against an AI attacker, and widen what runs without approval.
            </p>
          ) : (
            <ul className="mt-3 space-y-3">
              {off.map((c) => {
                const covers = c.partialCover.filter((p) => on.has(p.by));
                const lostSignals = stages.find((s) => s.id === c.id)?.newSignals.map((x) => x.name) ?? c.signals ?? [];
                const blocked = pathComponents.filter((x) => x.requires.includes(c.id)).map((x) => x.name);
                return (
                  <li key={c.id} className="rounded-lg border border-border p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="font-semibold">Without {c.name}</h4>
                      <span className={cn("rounded border px-1.5 text-[11px] font-medium", costTone[c.cost])}>{c.cost}</span>
                    </div>
                    <ul className="mt-2 space-y-1 text-sm">
                      {c.miss.map((m) => (
                        <li key={m} className="flex gap-2"><span aria-hidden="true" className="font-semibold text-red-700 dark:text-red-400">✕</span>{m}</li>
                      ))}
                    </ul>
                    {lostSignals.length > 0 && (
                      <p className="mt-2 text-xs">
                        <span className="font-semibold">Signals you won't have: </span>
                        {lostSignals.join(", ")}
                      </p>
                    )}
                    {blocked.length > 0 && <p className="mt-1 text-xs"><span className="font-semibold">Also can't add: </span>{blocked.join(", ")}</p>}
                    <p className="mt-2 text-xs">
                      <span className="font-semibold">Partly covered by what you have: </span>
                      {covers.length ? covers.map((p) => p.text).join(". ") : "Nothing on this path."}
                    </p>
                    <p className="mt-1 text-xs text-foreground/75"><span className="font-semibold">When skipping is reasonable: </span>{c.skipWhen}</p>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section aria-labelledby="chain-h" className="rounded-xl border border-border bg-card p-4">
          <h3 id="chain-h" className="text-sm font-semibold">3. Run an AI threat against this path</h3>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Threat scenario">
            {scenarios.map((x) => (
              <Button key={x.id} size="sm" variant={x.id === scenario.id ? "default" : "outline"} aria-pressed={x.id === scenario.id} onClick={() => setScenarioId(x.id)}>
                {x.name}
              </Button>
            ))}
          </div>
          <p className="mt-2 text-xs text-foreground/80">{scenario.summary}</p>
          <ol className="mt-3 space-y-2">
            {results.map((r, n) => (
              <li key={r.step.id} className="rounded-lg border border-border p-2.5">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm font-medium">{n + 1}. {r.step.label}</span>
                  <span className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium", outcomeMeta[r.outcome].badge)}>
                    <span className={cn("size-1.5 rounded-full", outcomeMeta[r.outcome].dot)} aria-hidden="true" />
                    {outcomeMeta[r.outcome].label}
                  </span>
                </div>
                {r.step.detail && <p className="mt-0.5 text-xs text-foreground/70">{r.step.detail}</p>}
                <p className="mt-1 text-xs text-foreground/80">{r.note}</p>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-xs text-foreground/70">Outcomes are illustrative, based on Microsoft public documentation, not a measurement of your tenant.</p>
        </section>
      </div>
    </div>
  );
}
