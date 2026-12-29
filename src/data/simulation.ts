export type Outcome = "missed" | "partial" | "caught" | "auto";
export type CostType = "Per-user licence" | "Included benefit" | "Azure consumption" | "AI consumption";

export interface AttackStep {
  id: string;
  label: string;
  detail: string;
}

/** An AI-driven threat actor, replayed at every stage. */
export const attackSteps: AttackStep[] = [
  { id: "recon", label: "AI-driven recon", detail: "Attacker's agent scans for an exposed cloud VM with an unpatched flaw and maps staff from public data" },
  { id: "access", label: "Initial access", detail: "AI-written, personalised spear-phish + automated exploit of the exposed VM within hours of disclosure" },
  { id: "exec", label: "Execution", detail: "Attachment spawns obfuscated PowerShell on a laptop" },
  { id: "identity", label: "Identity takeover", detail: "Token theft; attacker signs in as the user from new infrastructure" },
  { id: "lateral", label: "Machine-speed spread", detail: "Agent pivots to file servers in minutes, not days" },
  { id: "exfil", label: "C2 & exfiltration", detail: "Beaconing and data out via a path seen only in firewall logs" },
  { id: "respond", label: "Contain & harden", detail: "Stop the attack and close the gaps it used" },
];

export const outcomeMeta: Record<Outcome, { label: string; badge: string; dot: string }> = {
  missed: {
    label: "Not seen",
    badge: "bg-red-100 text-red-900 border-red-300 dark:bg-red-950 dark:text-red-100 dark:border-red-800",
    dot: "bg-red-700",
  },
  partial: {
    label: "Seen in isolation",
    badge: "bg-amber-100 text-amber-950 border-amber-300 dark:bg-amber-950 dark:text-amber-100 dark:border-amber-800",
    dot: "bg-amber-600",
  },
  caught: {
    label: "Correlated",
    badge: "bg-blue-100 text-blue-900 border-blue-300 dark:bg-blue-950 dark:text-blue-100 dark:border-blue-800",
    dot: "bg-blue-700",
  },
  auto: {
    label: "Handled automatically",
    badge: "bg-green-100 text-green-900 border-green-300 dark:bg-green-950 dark:text-green-100 dark:border-green-800",
    dot: "bg-green-700",
  },
};

export const autonomyLevels = ["Manual", "Alerted", "Automated", "Orchestrated", "AI-assisted", "Agentic"] as const;

export interface Signal {
  name: string;
  what: string;
}

export interface Stage {
  id: string;
  name: string;
  layer: string;
  licence: string;
  cost: CostType;
  costNote: string;
  newFeatures: string[];
  newSignals: Signal[];
  autonomy: number; // index into autonomyLevels
  queue: string;
  attack: Record<string, { outcome: Outcome; note: string }>;
  analyst: string;
  stillMissing: string[];
}

export const stages: Stage[] = [
  {
    id: "baseline",
    name: "Baseline protection",
    layer: "Prevention",
    licence: "Microsoft 365 E3",
    cost: "Per-user licence",
    costNote: "Defender Antivirus + Exchange Online Protection. Prevention only: no EDR, no XDR.",
    newFeatures: ["Defender Antivirus", "Exchange Online Protection filtering", "Entra ID sign-in logs (portal view)"],
    newSignals: [{ name: "Antivirus detections", what: "Per-device malware events, no hunting tables" }],
    autonomy: 0,
    queue: "No incident queue. Isolated antivirus events on individual devices.",
    attack: {
      recon: { outcome: "missed", note: "No view of exposure or attack paths" },
      access: { outcome: "partial", note: "Known-bad mail filtered; a novel AI-written lure gets through. VM exploit unseen" },
      exec: { outcome: "partial", note: "Known malware blocked; fileless PowerShell abuse is hard to see" },
      identity: { outcome: "missed", note: "No identity risk detection" },
      lateral: { outcome: "missed", note: "No behavioural telemetry" },
      exfil: { outcome: "missed", note: "Firewall logs not collected" },
      respond: { outcome: "missed", note: "Manual rebuilds and password resets, after the fact" },
    },
    analyst: "Learns about the breach from a user or a third party.",
    stillMissing: ["Device behaviour", "Cross-domain view", "Cloud workloads", "Log collection", "Automation", "AI"],
  },
  {
    id: "edr",
    name: "Add EDR",
    layer: "EDR",
    licence: "Microsoft Defender for Endpoint Plan 2",
    cost: "Per-user licence",
    costNote: "Per user (covers their devices). Included in Microsoft 365 E5 / E5 Security.",
    newFeatures: [
      "Behavioural device alerts + device timeline",
      "Isolate device, live response, collect package",
      "Automated investigation on devices",
      "Advanced hunting over device data (30 days)",
    ],
    newSignals: [
      { name: "DeviceProcessEvents", what: "Process creation incl. command lines" },
      { name: "DeviceNetworkEvents", what: "Connections from onboarded devices" },
      { name: "DeviceLogonEvents", what: "Logons on devices" },
      { name: "DeviceFileEvents", what: "File create / modify" },
    ],
    autonomy: 1,
    queue: "Device alerts. Each stands alone; email, identity and cloud are invisible.",
    attack: {
      recon: { outcome: "missed", note: "Exposure outside the device sensor" },
      access: { outcome: "partial", note: "Exploit seen only if the cloud VM is onboarded; email unseen" },
      exec: { outcome: "caught", note: "Suspicious PowerShell alert with full process tree" },
      identity: { outcome: "partial", note: "Credential-dumping behaviour on the device is alerted" },
      lateral: { outcome: "partial", note: "Visible on onboarded servers; machine speed outruns a manual analyst" },
      exfil: { outcome: "partial", note: "Connections from onboarded devices only; no firewall context" },
      respond: { outcome: "partial", note: "Analyst isolates devices by hand" },
    },
    analyst: "Has several device alerts and must work out manually that they are one attack.",
    stillMissing: ["Email and identity signals", "Correlation", "Automatic disruption", "Cloud posture"],
  },
  {
    id: "xdr",
    name: "Add XDR",
    layer: "XDR",
    licence: "Microsoft 365 E5 / E5 Security / Defender Suite",
    cost: "Per-user licence",
    costNote: "Adds Defender for Office 365 P2, Identity, Cloud Apps and Entra ID P2 alongside Endpoint P2.",
    newFeatures: [
      "Correlation engine: alerts → one incident",
      "Automatic attack disruption (contain user / device)",
      "Cross-domain AIR + Action center",
      "Zero-hour auto purge of delivered phish",
      "Entra ID Protection risky sign-ins",
      "Threat analytics",
    ],
    newSignals: [
      { name: "EmailEvents / UrlClickEvents", what: "Mail flow and link clicks" },
      { name: "IdentityLogonEvents", what: "AD / Entra authentications" },
      { name: "CloudAppEvents", what: "SaaS activity" },
      { name: "AlertInfo / AlertEvidence", what: "Every alert and its entities" },
    ],
    autonomy: 2,
    queue: "One incident telling the email → device → identity story.",
    attack: {
      recon: { outcome: "missed", note: "Still no cloud exposure view" },
      access: { outcome: "caught", note: "Phish detected and purged from all inboxes; VM exploit still unseen" },
      exec: { outcome: "caught", note: "Device alert joins the same incident" },
      identity: { outcome: "auto", note: "Attack disruption can contain the compromised user; risky sign-in flagged" },
      lateral: { outcome: "auto", note: "Attack disruption contains devices at machine speed" },
      exfil: { outcome: "partial", note: "Third-party firewall logs still outside Defender" },
      respond: { outcome: "auto", note: "AIR remediates email and devices; all actions in Action center" },
    },
    analyst: "Works one incident; containment may already have happened before they open it.",
    stillMissing: ["Cloud workload protection", "Firewall logs", "Case management", "AI"],
  },
  {
    id: "cloud",
    name: "Add Defender for Cloud",
    layer: "Cloud",
    licence: "Defender CSPM + Defender for Servers Plan 2 (and other workload plans)",
    cost: "Azure consumption",
    costNote: "Billed through Azure per protected resource (e.g. per server per hour). Covers Azure, AWS and GCP.",
    newFeatures: [
      "Attack path analysis for internet-exposed workloads",
      "Vulnerability assessment on cloud VMs",
      "Workload threat alerts joined to Defender incidents",
      "Exposure graph used by Security Exposure Management",
    ],
    newSignals: [
      { name: "Cloud workload alerts", what: "Server, storage, container, database threats" },
      { name: "Attack paths & recommendations", what: "Exposure findings, before any attack" },
      { name: "ExposureGraphNodes / Edges", what: "Asset relationships for hunting" },
    ],
    autonomy: 2,
    queue: "The VM exploit alert joins the same incident; the exposed VM was already on the attack-path list.",
    attack: {
      recon: { outcome: "partial", note: "Exposed VM flagged as an attack path beforehand, but fixing it is still a manual queue" },
      access: { outcome: "caught", note: "Phish + VM exploit both in one incident" },
      exec: { outcome: "caught", note: "As XDR" },
      identity: { outcome: "auto", note: "As XDR" },
      lateral: { outcome: "auto", note: "As XDR" },
      exfil: { outcome: "partial", note: "Cloud egress context improves; firewall-only path still unseen" },
      respond: { outcome: "auto", note: "As XDR, plus remediation guidance for the cloud resource" },
    },
    analyst: "Sees the cloud entry point, and had a warning about it before the attack.",
    stillMissing: ["Firewall / third-party logs", "Long retention", "Case management", "AI"],
  },
  {
    id: "isoc",
    name: "Turn on ISOC",
    layer: "ISOC",
    licence: "ISOC benefit on Defender Suite / M365 E5 / E7 (public preview)",
    cost: "Included benefit",
    costNote: "No extra licence. SIEM capabilities appear in the Defender portal; Defender data retention included.",
    newFeatures: [
      "Case management: incidents + tasks + owners",
      "Natural-language playbook generation",
      "Workbooks and SOC optimisation",
      "Included Defender retention (90 days from 15 Nov 2026)",
      "Azure Activity + Office 365 audit via connector",
    ],
    newSignals: [
      { name: "Longer Defender history", what: "Same tables, retained beyond 30 days" },
      { name: "AzureActivity", what: "Azure control-plane operations" },
      { name: "OfficeActivity", what: "Office 365 audit events" },
    ],
    autonomy: 3,
    queue: "The incident sits inside a case with tasks for the email, identity, cloud and server owners.",
    attack: {
      recon: { outcome: "partial", note: "As before" },
      access: { outcome: "caught", note: "As before" },
      exec: { outcome: "caught", note: "As before" },
      identity: { outcome: "auto", note: "As before" },
      lateral: { outcome: "auto", note: "As before" },
      exfil: { outcome: "partial", note: "Firewall logs need an ISOC workspace" },
      respond: { outcome: "auto", note: "Generated playbook notifies owners and tracks tasks in the case" },
    },
    analyst: "Runs the whole response in one case and can look further back.",
    stillMissing: ["Firewall / third-party logs", "UEBA", "Threat-intel indicators", "AI"],
  },
  {
    id: "workspace",
    name: "Add a workspace (SIEM depth)",
    layer: "Sentinel",
    licence: "ISOC workspace or Microsoft Sentinel workspace",
    cost: "Azure consumption",
    costNote: "Pay per GB ingested and retained. ISOC preview meter quoted at $2.40/GB pay-as-you-go; regional pricing varies.",
    newFeatures: [
      "500+ connectors (firewall, cloud, SaaS)",
      "Analytics rules over any log",
      "UEBA behaviour baselines",
      "Threat-intelligence indicator matching",
      "Automation rules + Logic Apps playbooks",
      "Long-term retention / data lake",
    ],
    newSignals: [
      { name: "CommonSecurityLog / Syslog", what: "Firewall, proxy, network devices" },
      { name: "SigninLogs / AuditLogs", what: "Full Entra ID logs" },
      { name: "BehaviorAnalytics", what: "UEBA anomalies" },
      { name: "Threat-intel indicators", what: "IOCs to match against logs" },
    ],
    autonomy: 3,
    queue: "The firewall analytics-rule alert joins the same incident: the full kill chain in one place.",
    attack: {
      recon: { outcome: "partial", note: "As before" },
      access: { outcome: "caught", note: "As before" },
      exec: { outcome: "caught", note: "As before" },
      identity: { outcome: "auto", note: "As before, plus UEBA flags the anomalous sign-in" },
      lateral: { outcome: "auto", note: "As before" },
      exfil: { outcome: "caught", note: "Sentinel analytics rule + TI match raise the alert; XDR joins it to the incident via the mapped IP and host" },
      respond: { outcome: "auto", note: "XDR contains users and devices; a Sentinel playbook blocks the C2 address on the firewall" },
    },
    analyst: "Sees the whole attack, including the part only the network saw.",
    stillMissing: ["AI help for analysts", "Agents for triage, investigation and hardening"],
  },
  {
    id: "copilot",
    name: "Add Security Copilot + agents",
    layer: "AI assist",
    licence: "Microsoft Security Copilot (included with M365 E5/E7)",
    cost: "Included benefit",
    costNote: "E5/E7: 400 SCUs per month per 1,000 licences (max 10,000), auto-provisioned. Otherwise provision SCUs (min 1, billed hourly) plus optional overage. Sentinel data lake, Logic Apps and third-party agents are extra.",
    newFeatures: [
      "Embedded: incident summary, guided response, script analysis, NL → KQL",
      "Phishing Triage Agent: auto-classifies user-reported phish",
      "Threat Hunting Agent: plain-English hunting that writes and runs KQL",
      "Dynamic Threat Detection Agent: always-on, raises its own alerts",
      "Threat Intelligence Briefing Agent: tailored TI briefings",
      "Conditional Access Optimization Agent (Entra): finds policy gaps",
      "Plugins + promptbooks across Defender, Sentinel, Entra, Intune, Purview",
    ],
    newSignals: [
      { name: "Alerts: detection source 'Security Copilot'", what: "Raised by the Dynamic Threat Detection Agent; correlate into existing incidents" },
      { name: "Agent verdicts on alerts", what: "Phishing Triage Agent assigns and classifies with its reasoning" },
      { name: "CloudAppEvents (CopilotAgent actions)", what: "Audit trail of agent activity" },
      { name: "SCU usage", what: "Capacity consumed per user, agent and plugin" },
    ],
    autonomy: 4,
    queue: "Reported phish arrive already triaged; incidents carry an AI summary; a new class of AI-raised alerts appears.",
    attack: {
      recon: { outcome: "partial", note: "Analyst can ask which exposed assets matter most; TI briefing flags the exploited flaw" },
      access: { outcome: "auto", note: "Phishing Triage Agent classifies the AI-written phish and its look-alikes" },
      exec: { outcome: "caught", note: "Copilot decodes the obfuscated PowerShell" },
      identity: { outcome: "auto", note: "As before; CA Optimization Agent flags the policy gap the token theft used" },
      lateral: { outcome: "auto", note: "As before" },
      exfil: { outcome: "caught", note: "Threat Hunting Agent finds other beaconing hosts from a plain-English question" },
      respond: { outcome: "auto", note: "Guided response suggests remaining steps" },
    },
    analyst: "Faster answers and pre-triaged phish, but humans still investigate and harden end to end.",
    stillMissing: ["Multi-agent investigation to a full attack story", "Agent-built detections from the attack", "Attacker-view recon on your own estate"],
  },
  {
    id: "perception",
    name: "Add Microsoft Perception",
    layer: "Agents",
    licence: "Microsoft Perception",
    cost: "AI consumption",
    costNote: "Priced separately from Copilot: pay-as-you-go, AI Flex Plan or MACC. Each agent needs an Entra Agent ID.",
    newFeatures: [
      "Recon Agent (red): attack paths, choke points",
      "Triage Agent (blue): true/false-positive verdicts",
      "Attack Investigation Agent (blue): full attack story",
      "TI + Detection Authoring agents (blue): new KQL detections",
      "Posture Prioritization + Identity Risk agents (green): fix order, Conditional Access",
    ],
    newSignals: [
      { name: "Sessions", what: "Immutable audit of every agent run and approval" },
      { name: "Verdicts & findings", what: "Written back to incidents and cases" },
    ],
    autonomy: 5,
    queue: "Alerts arrive pre-triaged; the incident has an agent-built timeline awaiting approval.",
    attack: {
      recon: { outcome: "auto", note: "Recon + Posture agents rank the exposed VM first; fix proposed for approval before exploitation" },
      access: { outcome: "auto", note: "Triage Agent classifies the alerts with an explanation" },
      exec: { outcome: "caught", note: "Feeds the agent investigation" },
      identity: { outcome: "auto", note: "As before; Identity Risk Agent proposes Conditional Access changes" },
      lateral: { outcome: "auto", note: "As before" },
      exfil: { outcome: "caught", note: "Part of the agent-reconstructed attack story" },
      respond: { outcome: "auto", note: "New detections + posture fixes proposed from the attack; humans approve high-impact actions" },
    },
    analyst: "Supervises agents, approves high-impact actions and applies judgement: defence at machine speed.",
    stillMissing: [],
  },
];

export const costTone: Record<CostType, string> = {
  "Per-user licence": "bg-muted text-foreground border-border",
  "Included benefit": "bg-green-100 text-green-900 border-green-300 dark:bg-green-950 dark:text-green-100 dark:border-green-800",
  "Azure consumption": "bg-blue-100 text-blue-900 border-blue-300 dark:bg-blue-950 dark:text-blue-100 dark:border-blue-800",
  "AI consumption": "bg-violet-100 text-violet-900 border-violet-300 dark:bg-violet-950 dark:text-violet-100 dark:border-violet-800",
};
