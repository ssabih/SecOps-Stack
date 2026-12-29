import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ExternalLink, Search } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { LicenceSimulator } from "@/components/licence-simulator";
import { DeploymentGuide } from "@/components/deployment-guide";
import { PathExplorer } from "@/components/path-explorer";
import { SentinelModes } from "@/components/sentinel-modes";
import {
  blocks,
  capabilities,
  components,
  concepts,
  glossary,
  journey,
  roleMeta,
  sources,
  type BlockId,
  type ComponentId,
  type Concept,
  type Role,
} from "@/data/stack";

const byId = Object.fromEntries(components.map((c) => [c.id, c])) as Record<ComponentId, (typeof components)[number]>;
const laneOrder: ComponentId[] = ["perception", "copilot", "isoc", "sentinel", "xdr", "edr"];

/* ---------- shared bits ---------- */

function RoleBadge({ role, compact = false }: { role: Role; compact?: boolean }) {
  if (role === "none") return <span className="text-muted-foreground" aria-label="Not involved">—</span>;
  const m = roleMeta[role];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium", m.className)}>
      <span className={cn("size-1.5 rounded-full", m.dot)} aria-hidden="true" />
      {compact ? m.label.replace("Needs workspace", "Workspace") : m.label}
    </span>
  );
}

const verdictTone: Record<Concept["verdict"], string> = {
  Shared: "bg-blue-100 text-blue-900 border-blue-300 dark:bg-blue-950 dark:text-blue-100 dark:border-blue-800",
  "Partly shared": "bg-amber-100 text-amber-950 border-amber-300 dark:bg-amber-950 dark:text-amber-100 dark:border-amber-800",
  Separate: "bg-muted text-foreground border-border",
};

function List({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-foreground/70">{title}</h4>
      <ul className="space-y-1 text-sm">
        {items.map((t) => (
          <li key={t} className="flex gap-2">
            <span className="mt-2 size-1 shrink-0 rounded-full bg-foreground/50" aria-hidden="true" />
            <span>{t}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- 1. Stack map ---------- */

function StackNode({
  id,
  selected,
  onSelect,
  className,
}: {
  id: ComponentId;
  selected: ComponentId;
  onSelect: (id: ComponentId) => void;
  className?: string;
}) {
  const c = byId[id];
  const active = selected === id;
  return (
    <button
      type="button"
      onClick={() => onSelect(id)}
      aria-pressed={active}
      className={cn(
        "group w-full rounded-lg border bg-card p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        active ? "border-primary ring-2 ring-primary/40" : "border-border hover:border-foreground/40",
        className,
      )}
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-semibold">{c.short}</span>
        <span className="text-[11px] font-medium uppercase tracking-wide text-foreground/65">{c.tier}</span>
      </div>
      <p className="mt-1 text-sm leading-snug text-foreground/80">{c.oneLiner}</p>
    </button>
  );
}

function Flow({ up, down }: { up?: string; down?: string }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1 py-1.5 text-xs text-foreground/75">
      {up && (
        <span className="inline-flex items-center gap-1">
          <ArrowUp className="size-3.5" aria-hidden="true" />
          {up}
        </span>
      )}
      {down && (
        <span className="inline-flex items-center gap-1">
          <ArrowDown className="size-3.5" aria-hidden="true" />
          {down}
        </span>
      )}
    </div>
  );
}

function Chip({ children }: { children: string }) {
  return <span className="rounded-md border border-dashed border-border px-2 py-1 text-xs">{children}</span>;
}

function StackView() {
  const [sel, setSel] = useState<ComponentId>("isoc");
  const c = byId[sel];
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <figure aria-labelledby="stack-cap" className="min-w-0">
        <figcaption id="stack-cap" className="mb-3 text-sm font-semibold">
          How the layers stack
        </figcaption>
        <div className="grid grid-cols-2 gap-3">
          <StackNode id="perception" selected={sel} onSelect={setSel} />
          <StackNode id="copilot" selected={sel} onSelect={setSel} />
        </div>
        <Flow up="incidents, entities, hunting data as context" down="verdicts, findings, approved actions" />
        <div className="rounded-xl border-2 border-dashed border-primary/50 p-3">
          <StackNode id="isoc" selected={sel} onSelect={setSel} />
          <Flow up="one incident queue · one hunting surface" down="cases, workbooks, automation" />
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <StackNode id="sentinel" selected={sel} onSelect={setSel} />
              <div className="flex flex-wrap gap-1.5" aria-label="Sentinel data sources">
                <Chip>500+ connectors</Chip>
                <Chip>Firewalls</Chip>
                <Chip>Azure activity</Chip>
                <Chip>Third-party SaaS</Chip>
              </div>
            </div>
            <div className="space-y-2">
              <StackNode id="xdr" selected={sel} onSelect={setSel} />
              <div className="flex flex-wrap gap-1.5" aria-label="Other Defender sensors">
                <Chip>Office 365</Chip>
                <Chip>Identity</Chip>
                <Chip>Cloud Apps</Chip>
                <Chip>Defender for Cloud</Chip>
                <Chip>Entra ID Protection</Chip>
              </div>
            </div>
          </div>
          <Flow up="device alerts + telemetry" down="isolate, live response, quarantine" />
          <StackNode id="edr" selected={sel} onSelect={setSel} />
        </div>
        <p className="mt-2 text-xs text-foreground/70">Dashed boundary: what ISOC brings together in the Defender portal.</p>
      </figure>

      <section aria-labelledby="detail-h" className="min-w-0 rounded-xl border border-border bg-card p-5 lg:sticky lg:top-16 lg:self-start">
        <p className="text-xs font-semibold uppercase tracking-wide text-primary">{c.tier}</p>
        <h3 id="detail-h" className="mt-1 text-xl font-semibold">{c.name}</h3>
        <p className="mt-2 text-sm leading-relaxed">{c.whatItIs}</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <List title="Owns" items={c.owns} />
          <List title="Shares with other layers" items={c.shares} />
          <List title="Unlocks" items={c.unlocks} />
          <List title="Does not / limits" items={c.doesNot} />
        </div>
        <div className="mt-4 rounded-lg bg-muted p-3 text-sm">
          <span className="font-semibold">Needs: </span>
          {c.needs}
        </div>
      </section>
    </div>
  );
}

/* ---------- 2. Signal journey ---------- */

function JourneyView() {
  const [i, setI] = useState(2);
  const step = journey[i];
  return (
    <div className="space-y-5">
      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full min-w-[760px] border-collapse text-sm">
          <caption className="sr-only">Which component acts at each stage of an attack, from telemetry to hardening</caption>
          <thead>
            <tr>
              <th scope="col" className="w-36 border-b border-border p-2 text-left text-xs font-semibold">Component</th>
              {journey.map((s, idx) => (
                <th key={s.id} scope="col" className="border-b border-border p-1.5">
                  <button
                    type="button"
                    onClick={() => setI(idx)}
                    aria-pressed={i === idx}
                    className={cn(
                      "flex w-full flex-col items-center rounded-md px-1 py-1.5 text-xs focus-visible:outline-2 focus-visible:outline-ring",
                      i === idx ? "bg-primary text-primary-foreground" : "hover:bg-muted",
                    )}
                  >
                    <span className="font-mono text-[10px] opacity-80">{idx + 1}</span>
                    <span className="font-semibold">{s.label}</span>
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {laneOrder.map((cid) => (
              <tr key={cid} className="border-b border-border last:border-0">
                <th scope="row" className="p-2 text-left text-xs font-medium">{byId[cid].short}</th>
                {journey.map((s, idx) => {
                  const r = s.roles[cid];
                  return (
                    <td key={s.id} className={cn("p-1.5 text-center", i === idx && "bg-muted")}>
                      {r ? (
                        <span
                          className={cn(
                            "mx-auto block size-3 rounded-full",
                            i === idx ? "bg-primary ring-2 ring-primary/30" : "bg-foreground/55",
                          )}
                          role="img"
                          aria-label={`${byId[cid].short} acts: ${r}`}
                        />
                      ) : (
                        <span className="sr-only">Not involved</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section aria-labelledby="step-h" aria-live="polite" className="grid gap-5 rounded-xl border border-border bg-card p-5 lg:grid-cols-[1fr_1fr]">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
              Step {i + 1} of {journey.length}
            </span>
            <span className="text-xs font-medium text-foreground/75">Object: {step.object}</span>
          </div>
          <h3 id="step-h" className="mt-2 text-xl font-semibold">{step.label}</h3>
          <p className="mt-2 font-serif text-[15px] italic leading-relaxed">{step.scenario}</p>
          <p className="mt-3 text-sm leading-relaxed">{step.explain}</p>
          <div className="mt-4 flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setI((v) => Math.max(0, v - 1))} disabled={i === 0}>
              <ChevronLeft aria-hidden="true" /> Previous
            </Button>
            <Button size="sm" onClick={() => setI((v) => Math.min(journey.length - 1, v + 1))} disabled={i === journey.length - 1}>
              Next <ChevronRight aria-hidden="true" />
            </Button>
          </div>
        </div>
        <ul className="divide-y divide-border">
          {laneOrder
            .filter((cid) => step.roles[cid])
            .map((cid) => (
              <li key={cid} className="py-2.5">
                <p className="text-sm font-semibold">{byId[cid].name}</p>
                <p className="text-sm text-foreground/85">{step.roles[cid]}</p>
              </li>
            ))}
        </ul>
      </section>
      <SentinelModes />
    </div>
  );
}

/* ---------- 3. Shared vs separate ---------- */

const verdicts: (Concept["verdict"] | "All")[] = ["All", "Shared", "Partly shared", "Separate"];

function SharedView() {
  const [filter, setFilter] = useState<(typeof verdicts)[number]>("All");
  const [selId, setSelId] = useState("incidents");
  const rows = concepts.filter((c) => filter === "All" || c.verdict === filter);
  const sel = rows.find((r) => r.id === selId) ?? rows[0];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by how shared a concept is">
        {verdicts.map((v) => (
          <Button key={v} size="sm" variant={filter === v ? "default" : "outline"} aria-pressed={filter === v} onClick={() => setFilter(v)}>
            {v}
            {v !== "All" && <span className="ml-1 opacity-80">({concepts.filter((c) => c.verdict === v).length})</span>}
          </Button>
        ))}
        <div className="ml-auto flex flex-wrap gap-2" aria-label="Legend">
          {(["creates", "shared", "uses", "workspace"] as Role[]).map((r) => (
            <RoleBadge key={r} role={r} />
          ))}
        </div>
      </div>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-[820px] border-collapse text-sm">
            <caption className="sr-only">Role of each component for each security concept</caption>
            <thead>
              <tr className="border-b border-border text-left text-xs">
                <th scope="col" className="p-2.5 font-semibold">Concept</th>
                {laneOrder.map((cid) => (
                  <th key={cid} scope="col" className="p-2.5 font-semibold">{byId[cid].short}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => {
                const active = sel?.id === c.id;
                return (
                  <tr key={c.id} className={cn("border-b border-border last:border-0", active && "bg-muted")}>
                    <th scope="row" className="p-2 text-left font-normal">
                      <button
                        type="button"
                        onClick={() => setSelId(c.id)}
                        aria-pressed={active}
                        className="w-full rounded px-1 py-0.5 text-left font-medium hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        {c.name}
                      </button>
                    </th>
                    {laneOrder.map((cid) => (
                      <td key={cid} className="p-2">
                        <RoleBadge role={c.cells[cid]} compact />
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {sel && (
          <section aria-labelledby="concept-h" aria-live="polite" className="rounded-xl border border-border bg-card p-5 xl:sticky xl:top-16 xl:self-start">
            <span className={cn("inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold", verdictTone[sel.verdict])}>{sel.verdict}</span>
            <h3 id="concept-h" className="mt-2 text-xl font-semibold">{sel.name}</h3>
            <p className="mt-2 text-sm leading-relaxed">{sel.summary}</p>
            <ul className="mt-4 divide-y divide-border">
              {laneOrder
                .filter((cid) => sel.cells[cid] !== "none")
                .map((cid) => (
                  <li key={cid} className="flex items-start justify-between gap-3 py-2">
                    <div>
                      <p className="text-sm font-semibold">{byId[cid].short}</p>
                      {sel.notes[cid] && <p className="text-sm text-foreground/85">{sel.notes[cid]}</p>}
                    </div>
                    <RoleBadge role={sel.cells[cid]} />
                  </li>
                ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

/* ---------- 4. What unlocks what ---------- */

const presets: { name: string; set: BlockId[] }[] = [
  { name: "Defender for Endpoint P2 only", set: ["mde"] },
  { name: "M365 E5 / E7", set: ["mde", "workloads", "isoc", "copilot"] },
  { name: "Sentinel only (Azure consumption)", set: ["workspace"] },
  { name: "E5 + Defender for Cloud + Sentinel + Perception", set: ["mde", "workloads", "cloud", "isoc", "workspace", "copilot", "perception"] },
];

function UnlockView() {
  const [have, setHave] = useState<Set<BlockId>>(new Set(["mde", "workloads", "isoc", "copilot"]));
  const toggle = (id: BlockId, on: boolean) =>
    setHave((prev) => {
      const n = new Set(prev);
      if (on) n.add(id);
      else n.delete(id);
      return n;
    });
  const groups = useMemo(() => Array.from(new Set(capabilities.map((c) => c.group))), []);
  const unlocked = capabilities.filter((c) => c.needs.every((n) => have.has(n))).length;
  const blockName = (id: BlockId) => blocks.find((b) => b.id === id)!.name;

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
      <section aria-labelledby="have-h" className="space-y-4 rounded-xl border border-border bg-card p-5 lg:sticky lg:top-16 lg:self-start">
        <h3 id="have-h" className="text-base font-semibold">What you have</h3>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Presets">
          {presets.map((p) => {
            const on = p.set.length === have.size && p.set.every((b) => have.has(b));
            return (
              <Button key={p.name} size="sm" variant={on ? "default" : "outline"} aria-pressed={on} onClick={() => setHave(new Set(p.set))}>
                {p.name}
              </Button>
            );
          })}
        </div>
        <ul className="space-y-3">
          {blocks.map((b) => (
            <li key={b.id} className="flex items-start gap-3">
              <Checkbox id={`b-${b.id}`} checked={have.has(b.id)} onCheckedChange={(v) => toggle(b.id, v === true)} className="mt-0.5" />
              <Label htmlFor={`b-${b.id}`} className="flex flex-col items-start gap-0.5 font-normal">
                <span className="font-medium">{b.name}</span>
                <span className="text-xs text-foreground/70">{b.detail}</span>
              </Label>
            </li>
          ))}
        </ul>
        <p className="text-xs text-foreground/70">Simplified dependencies; confirm licensing and preview status for your tenant.</p>
      </section>

      <section aria-labelledby="cap-h" className="min-w-0">
        <div className="mb-3 flex items-end justify-between gap-3">
          <h3 id="cap-h" className="text-base font-semibold">Capabilities</h3>
          <p className="text-sm" aria-live="polite">
            <span className="text-2xl font-semibold tabular-nums">{unlocked}</span>
            <span className="text-foreground/75"> of {capabilities.length} unlocked</span>
          </p>
        </div>
        <div className="mb-4 h-2 overflow-hidden rounded-full bg-muted" aria-hidden="true">
          <div className="h-full bg-primary transition-all" style={{ width: `${(unlocked / capabilities.length) * 100}%` }} />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {groups.map((g) => (
            <div key={g} className="rounded-xl border border-border bg-card">
              <h4 className="border-b border-border px-4 py-2.5 text-sm font-semibold">{g}</h4>
              <ul className="divide-y divide-border">
                {capabilities
                  .filter((c) => c.group === g)
                  .map((c) => {
                    const missing = c.needs.filter((n) => !have.has(n));
                    const ok = missing.length === 0;
                    return (
                      <li key={c.name} className={cn("flex items-start justify-between gap-3 px-4 py-2.5", !ok && "bg-muted/40")}>
                        <span className={cn("text-sm", ok ? "font-medium" : "text-foreground/80")}>{c.name}</span>
                        {ok ? (
                          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-green-300 bg-green-100 px-2 py-0.5 text-xs font-medium text-green-900 dark:border-green-800 dark:bg-green-950 dark:text-green-100">
                            <span className="size-1.5 rounded-full bg-green-700" aria-hidden="true" />
                            Unlocked
                          </span>
                        ) : (
                          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-amber-300 bg-amber-100 px-2 py-0.5 text-right text-xs font-medium text-amber-950 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100">
                            <span className="size-1.5 rounded-full bg-amber-600" aria-hidden="true" />
                            Add {missing.map(blockName).join(" + ")}
                          </span>
                        )}
                      </li>
                    );
                  })}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ---------- 5. Glossary ---------- */

function GlossaryView() {
  const [q, setQ] = useState("");
  const items = glossary.filter((g) => (g.term + g.def + g.where).toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div>
        <div className="relative mb-4 max-w-md">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-foreground/60" aria-hidden="true" />
          <Label htmlFor="gq" className="sr-only">Search terms</Label>
          <Input id="gq" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search terms" className="pl-8" />
        </div>
        <p className="mb-2 text-xs text-foreground/70" aria-live="polite">{items.length} terms</p>
        <dl className="divide-y divide-border rounded-xl border border-border bg-card">
          {items.map((g) => (
            <div key={g.term} className="grid gap-1 px-4 py-3 sm:grid-cols-[200px_1fr_160px] sm:gap-4">
              <dt className="font-semibold">{g.term}</dt>
              <dd className="text-sm leading-relaxed">{g.def}</dd>
              <dd className="text-xs text-foreground/75 sm:text-right">{g.where}</dd>
            </div>
          ))}
          {items.length === 0 && <div className="px-4 py-6 text-sm">No matching terms.</div>}
        </dl>
      </div>
      <aside aria-labelledby="src-h" className="rounded-xl border border-border bg-card p-4 lg:self-start">
        <h3 id="src-h" className="mb-2 text-sm font-semibold">Sources</h3>
        <ul className="space-y-2 text-sm">
          {sources.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noreferrer" className="inline-flex items-start gap-1 text-primary underline-offset-2 hover:underline">
                {s.label}
                <ExternalLink className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}

/* ---------- page ---------- */

export function HomePage() {
  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-5">
      <Tabs defaultValue="simulate" className="gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-lg font-semibold">From sensor to agent</h1>
          <TabsList aria-label="Views" className="h-auto flex-wrap justify-start">
            <TabsTrigger value="stack">Stack map</TabsTrigger>
            <TabsTrigger value="simulate">Licensing simulator</TabsTrigger>
            <TabsTrigger value="paths">Choose your path</TabsTrigger>
            <TabsTrigger value="deploy">Deployment guide</TabsTrigger>
            <TabsTrigger value="journey">Alert → incident → case</TabsTrigger>
            <TabsTrigger value="shared">Shared vs separate</TabsTrigger>
            <TabsTrigger value="unlock">What unlocks what</TabsTrigger>
            <TabsTrigger value="glossary">Glossary</TabsTrigger>
          </TabsList>
        </div>
        <div id="work" tabIndex={-1} className="outline-none">
          <TabsContent value="stack"><StackView /></TabsContent>
          <TabsContent value="simulate"><LicenceSimulator /></TabsContent>
          <TabsContent value="paths"><PathExplorer /></TabsContent>
          <TabsContent value="deploy"><DeploymentGuide /></TabsContent>
          <TabsContent value="journey"><JourneyView /></TabsContent>
          <TabsContent value="shared"><SharedView /></TabsContent>
          <TabsContent value="unlock"><UnlockView /></TabsContent>
          <TabsContent value="glossary"><GlossaryView /></TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
