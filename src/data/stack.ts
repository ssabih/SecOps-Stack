export type ComponentId = "edr" | "xdr" | "sentinel" | "isoc" | "copilot" | "perception";

export interface StackComponent {
  id: ComponentId;
  name: string;
  short: string;
  tier: string;
  oneLiner: string;
  whatItIs: string;
  owns: string[];
  shares: string[];
  doesNot: string[];
  unlocks: string[];
  needs: string;
}

export const components: StackComponent[] = [
  {
    id: "perception",
    name: "Microsoft Perception",
    short: "Perception",
    tier: "Agents that act",
    oneLiner: "Multi-agent system: red, blue and green agents run playbooks toward a security outcome.",
    whatItIs:
      "An agentic system in the Defender portal. Red agents scout like an attacker, blue agents triage and investigate, green agents prioritise and harden. Agents hand work to each other through Microsoft-provided playbooks, and humans approve high-impact actions.",
    owns: [
      "Agents (Recon, Triage, Threat Intelligence, Attack Investigation, Detection Authoring, Posture Prioritization, Identity Risk Reduction)",
      "Agent playbooks (Microsoft-preset, read-only today)",
      "Sessions: the immutable audit record of every agent run",
      "Approvals for agent actions",
    ],
    shares: [
      "Reads the same alerts, incidents and entities analysts see",
      "Writes verdicts and findings back to the incident, case or ticket",
      "Uses Defender + Sentinel signals and Microsoft threat intelligence as context",
      "Can be started by automation rules on supported playbooks",
    ],
    doesNot: [
      "Is not a data store or SIEM: it has no telemetry of its own",
      "Custom agent playbooks are not supported yet",
      "Is not Security Copilot: Copilot assists a person, Perception agents act",
    ],
    unlocks: [
      "Alerts triaged as true/false positive with an explanation",
      "Full attack story reconstructed from an incident",
      "KQL detections proposed from a threat-intel article",
      "Attack paths and posture fixes ranked by real risk",
    ],
    needs: "Separately priced (pay-as-you-go, AI Flex Plan or MACC). Each agent needs an Entra Agent ID and role assignment.",
  },
  {
    id: "copilot",
    name: "Microsoft Security Copilot",
    short: "Security Copilot",
    tier: "AI that assists",
    oneLiner: "Generative AI that helps an analyst summarise, explain and query.",
    whatItIs:
      "A generative-AI assistant embedded in the Defender portal and other Microsoft security products. It works at the analyst's side: summaries, guided response, script analysis and natural language to KQL.",
    owns: [
      "Prompts, promptbooks and plugins",
      "Embedded experiences (incident summary, guided response, script analysis)",
      "Security Copilot agents: Phishing Triage, Threat Hunting, Dynamic Threat Detection, TI Briefing, Conditional Access Optimization",
      "Capacity (Security Compute Units) and usage monitoring",
    ],
    shares: [
      "Grounds on the same incidents, alerts, entities and hunting data",
      "Output is attached to the analyst's current incident or query",
    ],
    doesNot: [
      "Its agents each do one job; it does not run cross-agent red/blue/green playbooks (that is Perception)",
      "Does not hold telemetry",
    ],
    unlocks: [
      "One-paragraph incident summaries",
      "Guided response recommendations",
      "Natural language to KQL in advanced hunting",
      "Plain-language explanation of obfuscated scripts",
      "Autonomous phishing triage and always-on AI detections",
    ],
    needs: "Included with M365 E5/E7 (400 SCUs/month per 1,000 licences, up to 10,000); otherwise provisioned SCUs. Priced separately from Perception.",
  },
  {
    id: "isoc",
    name: "ISOC in Microsoft Defender",
    short: "ISOC",
    tier: "Integrated SOC",
    oneLiner: "XDR + SIEM + threat intel + automation + AI as one SOC experience in the Defender portal.",
    whatItIs:
      "The Integrated Security Operations Center: SIEM capabilities turned on inside Defender for eligible customers, without first deploying a traditional SIEM. Start with Defender data; add an ISOC workspace when you need more data or workspace-only features.",
    owns: [
      "Cases: incidents plus tasks, collaboration, automation and AI summaries",
      "Workbooks over SOC data",
      "Natural-language playbook generation",
      "SOC optimisation recommendations",
      "Included retention for Defender data",
    ],
    shares: [
      "Same incident queue as Defender XDR",
      "Same Defender portal, entities and advanced hunting",
      "Workspace content (UEBA, TI, connectors) when an ISOC or Sentinel workspace is attached",
    ],
    doesNot: [
      "Existing Sentinel customers are not moved automatically: transition is a choice",
      "UEBA, threat intelligence and Azure/third-party data need an ISOC workspace",
      "Extra ingestion beyond included sources is charged",
    ],
    unlocks: [
      "SIEM-style operations on day one from Defender data",
      "Defender data retention: 30 days in preview, 90 days from 15 Nov 2026",
      "500+ connectors once a workspace is added",
    ],
    needs: "Microsoft Defender Suite, Microsoft 365 E5 or E7 (public preview). An Azure subscription to create a workspace.",
  },
  {
    id: "sentinel",
    name: "Microsoft Sentinel",
    short: "Sentinel",
    tier: "SIEM + SOAR",
    oneLiner: "Cloud SIEM: collect any log, write analytics rules, automate with playbooks.",
    whatItIs:
      "Microsoft's cloud-native SIEM and SOAR. It ingests Microsoft and non-Microsoft logs into a workspace, runs analytics rules to create alerts, enriches with UEBA and threat intelligence, and automates with automation rules and Logic Apps playbooks.",
    owns: [
      "Workspace / data lake: what data is kept and for how long",
      "Data connectors (firewalls, cloud, SaaS, on-prem)",
      "Analytics rules (scheduled, near-real-time)",
      "UEBA, watchlists, threat intelligence indicators",
      "Automation rules and Logic Apps playbooks",
    ],
    shares: [
      "In the Defender portal its incidents ARE Defender incidents (one queue)",
      "Its tables appear in the same advanced hunting as Defender tables",
      "Its alerts feed the same correlation engine",
    ],
    doesNot: [
      "Has no sensor of its own: it relies on connectors",
      "Cannot isolate a device itself; it calls the actuator (e.g. Defender for Endpoint) via playbooks",
    ],
    unlocks: [
      "Detection over third-party and custom logs",
      "Long-term retention and search",
      "Custom SOAR workflows",
      "Behaviour baselines via UEBA",
    ],
    needs: "Azure subscription + workspace; pay for data ingested and retained (or the ISOC path for eligible customers).",
  },
  {
    id: "xdr",
    name: "Microsoft Defender XDR",
    short: "Defender XDR",
    tier: "Extended detection & response",
    oneLiner: "Correlates alerts from every Defender workload into one incident and responds across domains.",
    whatItIs:
      "The cross-domain layer over Defender for Endpoint, Office 365, Identity, Cloud Apps, Defender for Cloud and Entra ID Protection. Its correlation engine groups related alerts by shared entities into incidents, and it can disrupt an attack automatically.",
    owns: [
      "Correlation engine: alerts → incidents",
      "Automatic attack disruption",
      "Automated investigation and response (AIR) + Action center",
      "Advanced hunting (KQL) over Defender tables, 30 days",
      "Custom detection rules, Threat analytics",
    ],
    shares: [
      "Incident queue shared with Sentinel and ISOC",
      "Entity pages (user, device, mailbox, IP) used by every layer",
      "Hunting tables queried by Sentinel, Copilot and Perception",
    ],
    doesNot: [
      "Is not a general log store: native Defender data only",
      "Raw hunting data is 30 days unless a SIEM workspace or ISOC retention extends it",
    ],
    unlocks: [
      "One incident = one attack story across email, identity, endpoint, cloud",
      "Machine-speed containment of users and devices",
      "Cross-workload hunting",
    ],
    needs: "Any Defender workload licence (E5 / Defender Suite include the full set).",
  },
  {
    id: "edr",
    name: "Defender for Endpoint (EDR)",
    short: "EDR",
    tier: "Sensor + actuator",
    oneLiner: "The device sensor: records behaviour, raises device alerts and takes device actions.",
    whatItIs:
      "Endpoint detection and response is the agent on each device. It records process, file, network and registry behaviour, detects malicious activity and gives responders device-level controls. It is one sensor among several that feed XDR.",
    owns: [
      "Device telemetry (DeviceProcessEvents, DeviceNetworkEvents …)",
      "Device alerts and device timeline",
      "Response actions: isolate, live response, collect package, stop & quarantine",
      "EDR in block mode",
    ],
    shares: [
      "Its alerts go into the XDR incident queue",
      "Its tables are in advanced hunting for everyone above",
      "Its isolation is the actuator attack disruption and playbooks call",
    ],
    doesNot: [
      "Sees devices only: no email, identity or SaaS context",
      "Does not correlate across domains: that is XDR's job",
    ],
    unlocks: ["Device visibility and containment", "The endpoint half of attack disruption"],
    needs: "Defender for Endpoint Plan 2 (or Defender for Business) on onboarded devices.",
  },
];

export const tierLinks: Record<ComponentId, string> = {
  perception: "reads & writes the same incidents, cases and entities",
  copilot: "grounds on the same incidents and hunting data",
  isoc: "wraps XDR + SIEM in one portal; cases group incidents",
  sentinel: "analytics-rule alerts join the same correlation; logs join hunting",
  xdr: "device alerts + telemetry flow up; isolation flows down",
  edr: "",
};

/* ---------------- Signal journey ---------------- */

export interface JourneyStep {
  id: string;
  label: string;
  object: string;
  scenario: string;
  explain: string;
  roles: Partial<Record<ComponentId, string>>;
}

export const journey: JourneyStep[] = [
  {
    id: "telemetry",
    label: "Telemetry",
    object: "Raw event",
    scenario: "A user opens a phishing attachment; a PowerShell process spawns on the laptop.",
    explain:
      "Sensors record raw events. Nothing is a threat yet: it is just data in tables. Defender data lands in Defender tables; firewall or third-party logs land in a Sentinel/ISOC workspace.",
    roles: {
      edr: "Records the process, file and network events",
      xdr: "Office 365 / Identity sensors record email and sign-ins",
      sentinel: "Ingests firewall and third-party logs via connectors",
      isoc: "Defender data retained without separate ingestion",
    },
  },
  {
    id: "alert",
    label: "Alert",
    object: "Alert",
    scenario: "\"Suspicious PowerShell command line\" on the device; \"Malicious attachment delivered\" on the mailbox.",
    explain:
      "An alert is ONE detection firing on evidence. Each product raises its own: EDR from behaviour, Office 365 from email, Sentinel from an analytics rule over logs.",
    roles: {
      edr: "Raises the device alert",
      xdr: "Raises email / identity alerts; runs custom detections",
      sentinel: "Analytics rule raises an alert on firewall beaconing",
      perception: "Triage Agent classifies supported alerts as true/false positive",
    },
  },
  {
    id: "incident",
    label: "Incident",
    object: "Incident",
    scenario: "The email, device and firewall alerts share a user, device and IP, so they become one incident.",
    explain:
      "An incident is the CORRELATED attack story: alerts grouped by shared entities and time. This is the main shared object: in the Defender portal there is one incident queue for XDR and Sentinel.",
    roles: {
      xdr: "Correlation engine creates and updates the incident",
      sentinel: "Its alerts join the same incident (one queue)",
      isoc: "Incident shown in the same Defender queue",
      copilot: "Summarises the incident",
    },
  },
  {
    id: "response",
    label: "Contain",
    object: "Action",
    scenario: "Attack disruption contains the device and the compromised user while the attack is still running.",
    explain:
      "Response happens at the actuators. XDR orchestrates (attack disruption, AIR); EDR performs the device action; Sentinel playbooks can call the same actions from automation.",
    roles: {
      edr: "Isolates the device",
      xdr: "Automatic attack disruption + AIR, logged in Action center",
      sentinel: "Automation rule / playbook can trigger extra actions",
      copilot: "Guided response suggests next steps",
    },
  },
  {
    id: "case",
    label: "Case",
    object: "Case",
    scenario: "The SOC lead opens a case, links the incident, assigns tasks to email and identity owners.",
    explain:
      "A case is the WORK container around one or more incidents: tasks, owners, collaboration, automation and AI summaries. Incidents describe the attack; the case manages the response.",
    roles: {
      isoc: "Case management (no workspace needed)",
      xdr: "Incidents are linked into the case",
      perception: "Agent results can land in the case",
    },
  },
  {
    id: "investigate",
    label: "Investigate",
    object: "Session / verdict",
    scenario: "The Attack Investigation Agent rebuilds the timeline, techniques and IOCs for the analyst to approve.",
    explain:
      "Deep investigation: agents and analysts use the same signals and entities. Perception records the run as a session (audit trail); Copilot helps the analyst query.",
    roles: {
      perception: "Attack Investigation Agent builds verdict + timeline",
      copilot: "Natural language to KQL, script analysis",
      xdr: "Advanced hunting over Defender tables",
      sentinel: "Workspace tables and UEBA in the same hunt",
    },
  },
  {
    id: "harden",
    label: "Harden",
    object: "Detection / fix",
    scenario: "New detection for the technique; Conditional Access gap fixed; exposed path closed.",
    explain:
      "The loop closes: what was learned becomes a new detection and a posture fix so the next attempt is blocked earlier.",
    roles: {
      perception: "Detection Authoring + Posture / Identity Risk agents propose fixes",
      sentinel: "New analytics rule deployed",
      xdr: "Custom detection rule; exposure insights",
      isoc: "SOC optimisation recommendations",
    },
  },
];

/* ---------------- Shared vs separate ---------------- */

export type Role = "creates" | "shared" | "uses" | "workspace" | "none";

export interface Concept {
  id: string;
  name: string;
  verdict: "Shared" | "Partly shared" | "Separate";
  summary: string;
  cells: Record<ComponentId, Role>;
  notes: Partial<Record<ComponentId, string>>;
}

export const concepts: Concept[] = [
  {
    id: "alerts",
    name: "Alerts",
    verdict: "Shared",
    summary: "Each product raises its own alerts, but all land in one alert queue in the Defender portal.",
    cells: { edr: "creates", xdr: "creates", sentinel: "creates", isoc: "shared", copilot: "uses", perception: "uses" },
    notes: {
      edr: "Device detections",
      xdr: "Email, identity, cloud-app alerts; custom detections",
      sentinel: "Analytics rules over workspace logs",
      perception: "Triage Agent classifies them",
    },
  },
  {
    id: "incidents",
    name: "Incidents",
    verdict: "Shared",
    summary: "One incident object. XDR's correlation engine builds it; Sentinel alerts join it; everything above reads it.",
    cells: { edr: "uses", xdr: "creates", sentinel: "shared", isoc: "shared", copilot: "uses", perception: "uses" },
    notes: {
      xdr: "Correlation engine owns grouping",
      sentinel: "Same incident in the Defender portal",
      perception: "Investigate attack playbook takes an incident ID",
    },
  },
  {
    id: "cases",
    name: "Cases",
    verdict: "Partly shared",
    summary: "A case is ISOC/Defender's work container. It links incidents but is a separate object from them.",
    cells: { edr: "none", xdr: "uses", sentinel: "none", isoc: "creates", copilot: "uses", perception: "uses" },
    notes: { isoc: "No workspace required", perception: "Results can be routed to a case" },
  },
  {
    id: "entities",
    name: "Entities (user, device, IP, mailbox)",
    verdict: "Shared",
    summary: "Entity pages are common across the portal and are how correlation links alerts.",
    cells: { edr: "creates", xdr: "shared", sentinel: "shared", isoc: "shared", copilot: "uses", perception: "uses" },
    notes: { edr: "Device inventory", sentinel: "UEBA adds behaviour baselines" },
  },
  {
    id: "hunting",
    name: "Advanced hunting (KQL)",
    verdict: "Shared",
    summary: "One hunting surface: Defender tables plus any attached workspace tables in the same query.",
    cells: { edr: "uses", xdr: "creates", sentinel: "shared", isoc: "shared", copilot: "uses", perception: "uses" },
    notes: { xdr: "30 days of Defender data", sentinel: "Workspace tables joinable", copilot: "Natural language to KQL" },
  },
  {
    id: "retention",
    name: "Data storage & retention",
    verdict: "Separate",
    summary: "Defender keeps its own 30-day hunting data; a workspace or data lake holds everything else on its own retention and bill.",
    cells: { edr: "none", xdr: "creates", sentinel: "creates", isoc: "workspace", copilot: "none", perception: "none" },
    notes: {
      xdr: "30 days hunting data",
      sentinel: "Configurable, billed per GB",
      isoc: "Included Defender retention (90 days from 15 Nov 2026); workspace for more data",
    },
  },
  {
    id: "detections",
    name: "Detection rules",
    verdict: "Partly shared",
    summary: "Different rule engines (custom detections vs analytics rules) but they feed the same alert queue.",
    cells: { edr: "creates", xdr: "creates", sentinel: "creates", isoc: "shared", copilot: "uses", perception: "uses" },
    notes: {
      xdr: "Custom detection rules over Defender tables",
      sentinel: "Scheduled / NRT analytics rules",
      perception: "Detection Authoring Agent proposes KQL",
    },
  },
  {
    id: "automation",
    name: "Automation & playbooks",
    verdict: "Separate",
    summary: "Three different things share the word 'playbook': Sentinel Logic Apps, ISOC generated playbooks, and Perception agent playbooks.",
    cells: { edr: "none", xdr: "creates", sentinel: "creates", isoc: "creates", copilot: "none", perception: "creates" },
    notes: {
      xdr: "AIR (built-in, not custom-authored)",
      sentinel: "Automation rules + Logic Apps playbooks",
      isoc: "Natural-language playbook generation",
      perception: "Agent playbooks (Microsoft-preset)",
    },
  },
  {
    id: "response",
    name: "Response actions",
    verdict: "Partly shared",
    summary: "Actions run at the actuators (device, identity, email); orchestration can come from XDR, Sentinel or agents.",
    cells: { edr: "creates", xdr: "creates", sentinel: "uses", isoc: "uses", copilot: "uses", perception: "uses" },
    notes: {
      edr: "Isolate, live response, quarantine",
      xdr: "Attack disruption, Action center",
      sentinel: "Calls actions via playbooks",
      perception: "Recommends; high-impact actions need approval",
    },
  },
  {
    id: "ueba",
    name: "UEBA & threat intelligence",
    verdict: "Partly shared",
    summary: "Defender has built-in threat analytics; UEBA and TI indicators live in a workspace.",
    cells: { edr: "none", xdr: "creates", sentinel: "creates", isoc: "workspace", copilot: "uses", perception: "uses" },
    notes: { xdr: "Threat analytics reports", sentinel: "UEBA, TI indicators", isoc: "Needs an ISOC workspace", perception: "Threat Intelligence Agent" },
  },
  {
    id: "access",
    name: "Access control",
    verdict: "Separate",
    summary: "Defender uses its unified RBAC, a workspace uses Azure RBAC, and agents use their own Entra Agent ID.",
    cells: { edr: "shared", xdr: "creates", sentinel: "creates", isoc: "shared", copilot: "uses", perception: "creates" },
    notes: { xdr: "Defender unified RBAC", sentinel: "Azure RBAC on the workspace", perception: "Entra Agent ID + role per agent" },
  },
];

export const roleMeta: Record<Role, { label: string; className: string; dot: string }> = {
  creates: {
    label: "Creates",
    className: "bg-green-100 text-green-900 border-green-300 dark:bg-green-950 dark:text-green-100 dark:border-green-800",
    dot: "bg-green-700",
  },
  shared: {
    label: "Shared",
    className: "bg-blue-100 text-blue-900 border-blue-300 dark:bg-blue-950 dark:text-blue-100 dark:border-blue-800",
    dot: "bg-blue-700",
  },
  uses: {
    label: "Uses",
    className: "bg-muted text-foreground border-border",
    dot: "bg-zinc-500",
  },
  workspace: {
    label: "Needs workspace",
    className: "bg-amber-100 text-amber-950 border-amber-300 dark:bg-amber-950 dark:text-amber-100 dark:border-amber-800",
    dot: "bg-amber-600",
  },
  none: { label: "Not involved", className: "border-transparent text-muted-foreground", dot: "" },
};

/* ---------------- Unlock builder ---------------- */

export type BlockId = "mde" | "workloads" | "cloud" | "isoc" | "workspace" | "copilot" | "perception";

export const blocks: { id: BlockId; name: string; detail: string }[] = [
  { id: "mde", name: "Defender for Endpoint (EDR)", detail: "Device sensor + actions" },
  { id: "workloads", name: "Other Defender workloads", detail: "Office 365, Identity, Cloud Apps" },
  { id: "cloud", name: "Defender for Cloud", detail: "Azure consumption, per resource" },
  { id: "isoc", name: "ISOC eligibility", detail: "Defender Suite, M365 E5 or E7" },
  { id: "workspace", name: "Sentinel / ISOC workspace", detail: "Azure subscription, pay per GB" },
  { id: "copilot", name: "Security Copilot", detail: "AI that assists" },
  { id: "perception", name: "Microsoft Perception", detail: "AI agents that act" },
];

export interface Capability {
  name: string;
  group: string;
  needs: BlockId[];
}

export const capabilities: Capability[] = [
  { name: "Device alerts, timeline and isolation", group: "Detect & respond", needs: ["mde"] },
  { name: "Advanced hunting over device data (30 days)", group: "Detect & respond", needs: ["mde"] },
  { name: "Cross-domain incidents (email + identity + device)", group: "Detect & respond", needs: ["mde", "workloads"] },
  { name: "Shadow IT / shadow AI discovery and OAuth app governance (Cloud Apps)", group: "Detect & respond", needs: ["workloads"] },
  { name: "Session controls for risky SaaS sessions (Cloud Apps)", group: "Detect & respond", needs: ["workloads"] },
  { name: "Automatic attack disruption", group: "Detect & respond", needs: ["mde", "workloads"] },
  { name: "Cloud attack paths & workload alerts", group: "Detect & respond", needs: ["cloud"] },
  { name: "Case management, workbooks, SOC optimisation", group: "Operate the SOC", needs: ["isoc"] },
  { name: "Natural-language playbook generation", group: "Operate the SOC", needs: ["isoc"] },
  { name: "Included Defender data retention (90 days from 15 Nov 2026)", group: "Operate the SOC", needs: ["isoc"] },
  { name: "Third-party & Azure log ingestion (500+ connectors)", group: "SIEM depth", needs: ["workspace"] },
  { name: "Analytics rules over any log", group: "SIEM depth", needs: ["workspace"] },
  { name: "UEBA and threat-intelligence indicators", group: "SIEM depth", needs: ["workspace"] },
  { name: "Logic Apps SOAR playbooks", group: "SIEM depth", needs: ["workspace"] },
  { name: "Incident summaries and guided response", group: "AI", needs: ["copilot"] },
  { name: "Natural language to KQL", group: "AI", needs: ["copilot"] },
  { name: "Agentic alert triage (Triage Agent)", group: "AI", needs: ["perception"] },
  { name: "Attack story reconstruction (Attack Investigation Agent)", group: "AI", needs: ["perception"] },
  { name: "Threat-led detections (TI + Detection Authoring agents)", group: "AI", needs: ["perception"] },
  { name: "Attack paths & posture ranking (Recon + Posture agents)", group: "AI", needs: ["perception"] },
];

/* ---------------- Glossary ---------------- */

export const glossary: { term: string; def: string; where: string }[] = [
  { term: "Defender for Cloud Apps (MDCA)", def: "SaaS security: discovers shadow IT and generative-AI apps, governs OAuth apps, controls risky sessions and detects anomalous SaaS activity. Feeds CloudAppEvents into Defender XDR.", where: "XDR workload (E5 / Defender Suite)" },
  { term: "Beaconing", def: "Malware on a compromised device checking in with the attacker's command-and-control server at regular intervals. One connection looks normal; the repeating pattern in firewall or proxy logs gives it away.", where: "Sentinel (firewall/proxy logs), EDR" },
  { term: "Entity mapping", def: "Setting on a Sentinel analytics rule that tags fields (IP, host, user) as entities. Without it, XDR cannot join the alert to an existing incident.", where: "Sentinel" },
  { term: "Microsoft 365 E7", def: "Microsoft 365 E5 plus Microsoft 365 Copilot, Microsoft Entra Suite and Microsoft Agent 365 in one per-user licence. Adds no SOC tooling beyond E5: Sentinel, Defender for Cloud and Perception are still separate.", where: "Licensing" },
  { term: "Microsoft Agent 365", def: "Control plane for AI agents: inventory, identity, policies and monitoring for the agents your organisation runs. Included in E7; also sold standalone.", where: "E7 / add-on" },
  { term: "Microsoft Entra Suite", def: "Adds identity governance (access reviews, lifecycle) and network access (Private Access, Internet Access) beyond Entra ID P2.", where: "E7 / add-on" },
  { term: "Alert", def: "A single detection firing on evidence. Many alerts can belong to one incident.", where: "EDR, XDR, Sentinel" },
  { term: "Incident", def: "A group of related alerts and entities that together tell one attack story.", where: "XDR (shared with Sentinel/ISOC)" },
  { term: "Case", def: "A work container around one or more incidents with tasks, owners, collaboration and summaries.", where: "ISOC / Defender portal" },
  { term: "Entity", def: "A user, device, mailbox, IP, file or app that alerts reference. Correlation joins alerts through shared entities.", where: "All" },
  { term: "Correlation engine", def: "Logic in Defender XDR that merges alerts into incidents by entities, time and techniques.", where: "XDR" },
  { term: "Automatic attack disruption", def: "XDR automatically contains compromised users and devices during an active attack.", where: "XDR + EDR" },
  { term: "AIR", def: "Automated investigation and response: built-in investigations that remediate and log in the Action center.", where: "XDR" },
  { term: "Advanced hunting", def: "KQL queries over Defender tables, plus workspace tables when one is attached.", where: "XDR, Sentinel" },
  { term: "Custom detection rule", def: "A scheduled KQL query in Defender that creates alerts.", where: "XDR" },
  { term: "Analytics rule", def: "A Sentinel query (scheduled or near-real-time) over workspace logs that creates alerts.", where: "Sentinel" },
  { term: "Automation rule", def: "Trigger-condition-action logic on incidents or alerts; can start a playbook.", where: "Sentinel / ISOC" },
  { term: "Playbook (SOAR)", def: "A Logic Apps workflow run by Sentinel automation.", where: "Sentinel" },
  { term: "Playbook (Perception)", def: "A Microsoft-preset, agent-driven workflow toward one security outcome. Not the same as a SOAR playbook.", where: "Perception" },
  { term: "Session", def: "The immutable record of an agent run: inputs, decisions, outputs and approvals.", where: "Perception" },
  { term: "Agent identity", def: "The Entra Agent ID an agent uses; its roles govern what data the agent can reach.", where: "Perception" },
  { term: "Workspace", def: "The Log Analytics / ISOC workspace that stores ingested logs and enables UEBA, TI and connectors.", where: "Sentinel, ISOC" },
  { term: "UEBA", def: "User and entity behaviour analytics: baselines normal behaviour and flags anomalies.", where: "Sentinel / ISOC workspace" },
  { term: "Data connector", def: "Brings a log source into the workspace. 500+ are available.", where: "Sentinel, ISOC" },
  { term: "Red / blue / green agents", def: "Red scout like an attacker, blue triage and investigate, green prioritise fixes and harden.", where: "Perception" },
  { term: "SIEM vs XDR", def: "SIEM is breadth (any log, long retention, custom rules). XDR is depth (native sensors, correlation, built-in response).", where: "Sentinel vs XDR" },
];

export const sources = [
  { label: "Compare Copilot in Microsoft 365 E3, E5 and E7 (Microsoft Learn)", url: "https://learn.microsoft.com/en-us/copilot/plan/compare-copilot-e3-e5-e7" },
  { label: "Microsoft 365 E7 and Agent 365 are generally available (Microsoft)", url: "https://techcommunity.microsoft.com/blog/microsoft_365blog/microsoft-365-e7-and-agent-365-are-now-generally-available/4516295" },
  { label: "Microsoft Sentinel in the Defender portal (Microsoft Learn)", url: "https://learn.microsoft.com/en-us/azure/sentinel/microsoft-sentinel-defender-portal" },
  { label: "Security Copilot SCUs and capacity (Microsoft Learn)", url: "https://learn.microsoft.com/en-us/copilot/security/security-compute-units-capacity" },
  { label: "Security Copilot in Microsoft 365 E5 (Microsoft)", url: "https://www.microsoft.com/en-au/security/security-copilot-in-microsoft-365-e5" },
  { label: "ISOC in Microsoft Defender (Microsoft Learn)", url: "https://learn.microsoft.com/en-us/defender-xdr/isoc-overview" },
  { label: "What is Microsoft Perception? (Microsoft Learn)", url: "https://learn.microsoft.com/en-us/security/agentic-security/agentic-security-overview" },
  { label: "Key concepts in Perception (Microsoft Learn)", url: "https://learn.microsoft.com/en-us/security/agentic-security/agentic-security-concepts" },
  { label: "ISOC launch post (Tech Community)", url: "https://techcommunity.microsoft.com/blog/MicrosoftThreatProtectionBlog/integrated-security-operations-center-in-microsoft-defender/4559097" },
];
