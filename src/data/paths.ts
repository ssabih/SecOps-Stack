import type { CostType, Outcome } from "@/data/simulation";

export type PathId = "edr" | "mdo" | "mdi" | "mdca" | "cloud" | "isoc" | "workspace" | "copilot" | "perception" | "entrasuite" | "agent365";

export interface PathComponent {
  id: PathId;
  name: string;
  role: string;
  cost: CostType;
  requires: PathId[];
  /** What you lose by not having it. */
  miss: string[];
  /** What still partly covers the gap, keyed by the component that provides it. */
  partialCover: { by: PathId; text: string }[];
  /** Who usually skips it, and when that is a reasonable call. */
  skipWhen: string;
  /** Signals it generates, where the simulator has no stage for it. */
  signals?: string[];
}

export const pathComponents: PathComponent[] = [
  {
    id: "edr",
    name: "Defender for Endpoint P2 (EDR)",
    role: "Device sensor",
    cost: "Per-user licence",
    requires: [],
    miss: [
      "No process, file or network telemetry from laptops and servers",
      "No device isolation, live response or automated remediation",
      "Attack disruption cannot contain devices",
      "Every agent above loses its richest evidence source",
    ],
    partialCover: [{ by: "workspace", text: "Windows event logs in Sentinel give partial device visibility, with no response actions" }],
    skipWhen: "Rarely sensible. Only if another EDR is in place, and then you lose Microsoft's cross-domain correlation and attack disruption on devices.",
  },
  {
    id: "mdo",
    name: "Defender for Office 365 P2",
    role: "Email and collaboration protection",
    cost: "Per-user licence",
    requires: [],
    miss: [
      "AI-written, personalised phish is not detonated in a sandbox or pulled back after delivery (no Safe Links, Safe Attachments, ZAP)",
      "No automated investigation of email: every reported phish is checked by hand",
      "No Phishing Triage Agent (it works on Defender for Office 365 reports)",
      "No attack simulation training against AI-style lures",
    ],
    partialCover: [{ by: "edr", text: "Defender for Endpoint still catches the payload once it runs on a device" }],
    skipWhen: "Only if another secure email gateway is in place, and then you lose email evidence in the XDR incident.",
    signals: ["EmailEvents", "EmailAttachmentInfo", "EmailUrlInfo", "UrlClickEvents", "EmailPostDeliveryEvents"],
  },
  {
    id: "mdi",
    name: "Defender for Identity",
    role: "On-premises identity sensors (AD, AD FS, AD CS)",
    cost: "Per-user licence",
    requires: [],
    miss: [
      "No detection of credential theft, pass-the-hash, Kerberoasting or DCSync on-premises",
      "Lateral movement between servers is invisible at the identity layer",
      "Attack disruption cannot disable a compromised on-premises account",
      "No identity posture findings (risky service accounts, weak delegation)",
    ],
    partialCover: [
      { by: "edr", text: "Defender for Endpoint sees some credential dumping on onboarded devices" },
      { by: "workspace", text: "Domain controller security events in Sentinel, with manual response" },
    ],
    skipWhen: "Only if you have no on-premises Active Directory. Entra ID Protection (in E5) covers cloud sign-ins either way.",
    signals: ["IdentityLogonEvents", "IdentityDirectoryEvents", "IdentityQueryEvents", "Identity alerts"],
  },
  {
    id: "mdca",
    name: "Defender for Cloud Apps",
    role: "SaaS security: shadow IT/AI, OAuth apps, sessions",
    cost: "Per-user licence",
    requires: [],
    miss: [
      "No shadow IT and shadow AI discovery: you don't know which AI apps users send data to",
      "No app governance: malicious or over-permissioned OAuth app consents go unseen",
      "No session controls (Conditional Access App Control) to block downloads or uploads in risky sessions",
      "No detection of anomalous SaaS behaviour (impossible travel, mass download, suspicious inbox rules)",
      "No SaaS response actions such as suspending a user or revoking an app",
    ],
    partialCover: [
      { by: "workspace", text: "SaaS audit logs in Sentinel, with your own rules and manual response" },
      { by: "agent365", text: "Agent 365 covers your own AI agents, not third-party SaaS and AI apps" },
    ],
    skipWhen: "Rarely sensible with heavy SaaS or generative-AI use. It is the main view of where data leaves through cloud apps.",
    signals: ["CloudAppEvents", "Cloud discovery (shadow IT/AI) data", "App governance alerts", "OAuthAppInfo"],
  },
  {
    id: "cloud",
    name: "Defender for Cloud",
    role: "Cloud and AI workload protection",
    cost: "Azure consumption",
    requires: [],
    miss: [
      "Exposed, unpatched cloud VMs are not found before attackers find them",
      "No attack-path analysis to sensitive data",
      "No threat protection for your AI services (prompt injection, jailbreak, data leakage)",
      "Cloud workload alerts are missing from incidents",
    ],
    partialCover: [
      { by: "edr", text: "Defender for Endpoint on VMs still detects post-exploitation activity" },
      { by: "workspace", text: "Azure Activity logs in Sentinel show control-plane changes" },
    ],
    skipWhen: "If you run no meaningful Azure, AWS or GCP workloads. Otherwise this is the recon gap AI attackers exploit first.",
  },
  {
    id: "isoc",
    name: "ISOC (no workspace)",
    role: "SOC console: cases, playbooks, optimisation",
    cost: "Included benefit",
    requires: ["edr"],
    miss: [
      "No case management to track a campaign across incidents",
      "No natural-language playbooks",
      "No SOC optimisation recommendations",
      "Without a workspace either, retention stays at 30 days of hunting data",
    ],
    partialCover: [{ by: "workspace", text: "A Sentinel workspace provides incidents, automation rules and Logic App playbooks" }],
    skipWhen: "Little reason to skip: it is included with E5/E7 and Defender Suite. Preview status may matter for some change boards.",
  },
  {
    id: "workspace",
    name: "Sentinel / ISOC workspace",
    role: "SIEM: third-party logs, UEBA, TI, long retention",
    cost: "Azure consumption",
    requires: [],
    miss: [
      "Firewall, proxy, VPN and non-Microsoft logs are not collected: C2 and exfiltration seen only on the network go unseen",
      "No UEBA behaviour baselines or large-scale threat-intelligence matching",
      "No long-term retention for hunting old campaigns",
      "No Logic App playbooks to act on non-Microsoft tools (block IP on firewall, open ticket)",
      "Copilot and Perception cannot reason over those logs",
    ],
    partialCover: [
      { by: "edr", text: "DeviceNetworkEvents show connections from managed devices only" },
      { by: "isoc", text: "ISOC gives cases and playbooks on Defender data, but not third-party logs" },
    ],
    skipWhen: "When your critical evidence already sits in Defender (Microsoft-heavy estate, no third-party network stack) and 30–90 days of history is enough.",
  },
  {
    id: "copilot",
    name: "Security Copilot + agents",
    role: "AI that assists; single-task agents",
    cost: "Included benefit",
    requires: [],
    miss: [
      "No incident summaries, guided response or script decoding",
      "No natural language → KQL: hunting needs KQL skills",
      "No Phishing Triage Agent: every user-reported phish is triaged by hand",
      "No Dynamic Threat Detection Agent: no AI-raised alerts",
      "No Conditional Access Optimization Agent or TI briefings",
    ],
    partialCover: [{ by: "perception", text: "Perception's Triage and Attack Investigation agents cover triage and investigation" }],
    skipWhen: "Hard to justify on E5/E7, where capacity is included. Without E5, weigh SCU cost against analyst hours on triage.",
  },
  {
    id: "perception",
    name: "Microsoft Perception",
    role: "Multi-agent SOC: red, blue, green",
    cost: "AI consumption",
    requires: ["edr"],
    miss: [
      "No attacker-view recon of your own estate (Recon Agent)",
      "No multi-agent investigation building the full attack story",
      "No agent-authored detections from each attack",
      "No posture and identity fixes ranked and proposed for approval",
      "Response autonomy stops at AI-assisted: humans still drive novel attacks",
    ],
    partialCover: [{ by: "copilot", text: "Security Copilot agents cover phishing triage, hunting and AI detections, one task at a time" }],
    skipWhen: "If the SOC is not yet ready to supervise agents, or the earlier layers are not tuned. Add once XDR and Copilot are stable.",
  },
  {
    id: "entrasuite",
    name: "Microsoft Entra Suite",
    role: "Identity governance + network access",
    cost: "Per-user licence",
    requires: [],
    miss: [
      "No identity governance lifecycle: stale and excess access (for people and agents) lingers",
      "No Entra Internet Access: no identity-aware web filtering of where users and agents send data",
      "No Entra Private Access: VPN-style broad network access stays in place",
      "No Verified ID for high-assurance identity checks",
    ],
    partialCover: [
      { by: "mdi", text: "Entra ID P2 in E5 still gives Identity Protection, Conditional Access and PIM" },
      { by: "workspace", text: "Firewall and proxy logs in Sentinel show outbound destinations after the fact" },
    ],
    skipWhen: "If you already run a third-party SSE/ZTNA and identity governance platform. Included in E7; an add-on on E5.",
    signals: ["Entra Internet Access traffic logs", "Private Access traffic logs", "Access review and lifecycle audit events"],
  },
  {
    id: "agent365",
    name: "Microsoft Agent 365",
    role: "Control plane for your AI agents",
    cost: "Per-user licence",
    requires: [],
    miss: [
      "No single inventory of the AI agents running in your organisation, or their owners",
      "No central policies for what each agent may access",
      "No monitoring of agent behaviour and risk signals",
      "No one-place block or disable for a misbehaving agent",
    ],
    partialCover: [
      { by: "mdca", text: "Defender for Cloud Apps shows some agent and app activity in CloudAppEvents, and app governance flags risky OAuth apps" },
      { by: "cloud", text: "Defender for Cloud protects AI apps you host in Azure (prompt injection, jailbreak)" },
    ],
    skipWhen: "If your organisation runs few or no AI agents. Included in E7; also sold standalone.",
    signals: ["Agent inventory and ownership", "Agent behaviour and risk signals", "Agent access and policy audit"],
  },
];

export interface Rule {
  needs: PathId[];
  outcome: Outcome;
  note: string;
}

export interface Scenario {
  id: string;
  name: string;
  summary: string;
  steps: { id: string; label: string; detail: string }[];
  rules: Record<string, Rule[]>;
}

/** For each attack step, ordered weakest → strongest; the strongest satisfied rule wins. */
const actorRules: Record<string, Rule[]> = {
  recon: [
    { needs: ["copilot"], outcome: "partial", note: "TI briefing flags the exploited flaw; nothing shows your exposed VM" },
    { needs: ["cloud"], outcome: "caught", note: "Attack paths show the exposed, unpatched VM" },
    { needs: ["cloud", "perception"], outcome: "auto", note: "Recon + Posture agents rank the VM first and propose the fix for approval" },
  ],
  access: [
    { needs: ["edr"], outcome: "partial", note: "Payload seen on the device only; the phish itself is invisible" },
    { needs: ["mdo"], outcome: "caught", note: "Defender for Office 365 detonates the phish and pulls it back (ZAP)" },
    { needs: ["mdo", "copilot"], outcome: "auto", note: "Phishing Triage Agent classifies the AI-written phish and its look-alikes" },
    { needs: ["mdo", "perception"], outcome: "auto", note: "Perception Triage Agent issues a verdict with reasoning" },
  ],
  exec: [
    { needs: ["workspace"], outcome: "partial", note: "Windows event logs hint at PowerShell; no response actions" },
    { needs: ["edr"], outcome: "caught", note: "EDR blocks and alerts on the obfuscated script" },
  ],
  identity: [
    { needs: ["workspace"], outcome: "partial", note: "Analytics rule on sign-in logs; containment is manual" },
    { needs: ["mdca"], outcome: "caught", note: "Defender for Cloud Apps flags the token replay as an anomalous SaaS session" },
    { needs: ["mdi"], outcome: "caught", note: "Defender for Identity and Entra ID Protection flag the stolen identity" },
    { needs: ["edr", "mdi"], outcome: "auto", note: "Attack disruption disables the user and revokes sessions" },
  ],
  lateral: [
    { needs: ["workspace"], outcome: "partial", note: "Logon events in the SIEM; humans respond at human speed" },
    { needs: ["edr"], outcome: "partial", note: "Seen on onboarded devices; analyst isolates by hand" },
    { needs: ["edr", "mdi"], outcome: "auto", note: "Attack disruption contains devices and the account at machine speed" },
  ],
  exfil: [
    { needs: ["edr"], outcome: "partial", note: "Connections from managed devices only; firewall-only path unseen" },
    { needs: ["mdca"], outcome: "partial", note: "Defender for Cloud Apps sees mass download or upload to cloud storage, not the C2 channel" },
    { needs: ["workspace"], outcome: "caught", note: "Sentinel rule + TI match alert on the C2 beaconing; separate incident without Defender workloads" },
    { needs: ["workspace", "edr"], outcome: "auto", note: "Sentinel raises the alert, XDR joins it to the device incident; a Sentinel playbook blocks the C2 address on the firewall" },
  ],
  respond: [
    { needs: ["edr"], outcome: "partial", note: "Analyst isolates and remediates by hand" },
    { needs: ["edr", "mdi"], outcome: "auto", note: "Automated investigation + attack disruption contain the attack" },
    { needs: ["edr", "mdi", "perception"], outcome: "auto", note: "Contained, then new detections and posture fixes proposed: every attack hardens you" },
  ],
};

const hijackRules: Record<string, Rule[]> = {
  inject: [
    { needs: ["mdo"], outcome: "partial", note: "Email and link protection may flag the carrier message, not the hidden instructions" },
    { needs: ["cloud"], outcome: "caught", note: "Threat protection for AI services flags prompt injection on AI apps you host in Azure" },
    { needs: ["agent365"], outcome: "caught", note: "Agent behaviour and risk signals show the agent acting off-pattern" },
  ],
  privilege: [
    { needs: ["mdi"], outcome: "partial", note: "Entra ID P2 shows the agent's app permissions if someone looks" },
    { needs: ["mdca"], outcome: "caught", note: "App governance in Defender for Cloud Apps flags the over-permissioned app" },
    { needs: ["agent365"], outcome: "caught", note: "Agent inventory shows the agent, its owner and its excess access" },
    { needs: ["agent365", "entrasuite"], outcome: "auto", note: "Governance policies and access reviews strip excess agent access before it is abused" },
  ],
  abuse: [
    { needs: ["mdca"], outcome: "caught", note: "Defender for Cloud Apps flags the app's unusual SaaS data access" },
    { needs: ["agent365"], outcome: "caught", note: "Defender and Purview protections extend to the agent's data access" },
    { needs: ["agent365", "perception"], outcome: "auto", note: "Agent risk signals feed triage and investigation agents for a verdict" },
  ],
  egress: [
    { needs: ["workspace"], outcome: "partial", note: "Firewall logs show the upload after it happened" },
    { needs: ["mdca"], outcome: "partial", note: "Cloud discovery shows the unsanctioned destination; session controls cover browser sessions, not agent API calls" },
    { needs: ["entrasuite"], outcome: "auto", note: "Entra Internet Access web filtering blocks the attacker destination" },
  ],
  contain: [
    { needs: ["mdi"], outcome: "partial", note: "Disable the account or app registration behind the agent, if you can find it" },
    { needs: ["mdca"], outcome: "caught", note: "Defender for Cloud Apps can revoke or disable the OAuth app; someone has to decide" },
    { needs: ["agent365"], outcome: "auto", note: "Block or disable the agent from one control plane; audit what it touched" },
  ],
};

export const scenarios: Scenario[] = [
  {
    id: "actor",
    name: "AI-driven threat actor",
    summary: "An attacker's AI agent runs a full intrusion at machine speed.",
    steps: [
      { id: "recon", label: "AI-driven recon", detail: "" },
      { id: "access", label: "Initial access", detail: "" },
      { id: "exec", label: "Execution", detail: "" },
      { id: "identity", label: "Identity takeover", detail: "" },
      { id: "lateral", label: "Machine-speed spread", detail: "" },
      { id: "exfil", label: "C2 & exfiltration", detail: "" },
      { id: "respond", label: "Contain & harden", detail: "" },
    ],
    rules: actorRules,
  },
  {
    id: "hijack",
    name: "Your AI agent hijacked",
    summary: "Hidden instructions in a document turn one of your own AI agents against you.",
    steps: [
      { id: "inject", label: "Prompt injection", detail: "Hidden instructions planted in a shared file the agent reads" },
      { id: "privilege", label: "Over-privileged agent", detail: "Agent has broad access nobody reviewed" },
      { id: "abuse", label: "Agent pulls sensitive data", detail: "It uses its own access, so nothing looks like a stolen login" },
      { id: "egress", label: "Data sent out", detail: "Agent posts the data to an attacker-controlled site" },
      { id: "contain", label: "Contain the agent", detail: "Find it, stop it, see what it touched" },
    ],
    rules: hijackRules,
  },
];

export const presets: { name: string; licence: string; on: PathId[] }[] = [
  { name: "M365 E3", licence: "M365 E3 only. No Defender P2, no included Security Copilot.", on: [] },
  { name: "M365 E5", licence: "M365 E5 (or Defender Suite). Security Copilot capacity included.", on: ["edr", "mdo", "mdi", "mdca", "isoc", "copilot"] },
  { name: "M365 E7", licence: "M365 E7 = E5 + Microsoft 365 Copilot + Entra Suite + Agent 365. No extra SOC tooling over E5.", on: ["edr", "mdo", "mdi", "mdca", "isoc", "copilot", "entrasuite", "agent365"] },
  { name: "E5 + Defender for Cloud + Sentinel", licence: "M365 E5 + Azure consumption for Defender for Cloud and Sentinel.", on: ["edr", "mdo", "mdi", "mdca", "cloud", "isoc", "workspace", "copilot"] },
  { name: "E5 + Perception, no Sentinel", licence: "M365 E5 + Defender for Cloud (Azure) + Perception (AI consumption).", on: ["edr", "mdo", "mdi", "mdca", "cloud", "isoc", "copilot", "perception"] },
  { name: "Sentinel only", licence: "No M365 security licence. Sentinel on Azure consumption only.", on: ["workspace"] },
  { name: "E7 + Defender for Cloud + Sentinel + Perception", licence: "M365 E7 + Azure consumption (Defender for Cloud, Sentinel) + Perception (AI consumption). Every component on.", on: ["edr", "mdo", "mdi", "mdca", "cloud", "isoc", "workspace", "copilot", "perception", "entrasuite", "agent365"] },
];

/** What you would actually buy for a given selection. */
export function billFor(on: Set<PathId>): { label: string; items: string[] }[] {
  const lic: string[] = [];
  const workloads = on.has("mdo") || on.has("mdi") || on.has("mdca");
  const e5 = on.has("edr") || workloads || on.has("isoc");
  const e7Extras = on.has("entrasuite") || on.has("agent365");
  if (e5 && on.has("entrasuite") && on.has("agent365")) lic.push("M365 E7 (covers E5 + Entra Suite + Agent 365)");
  else {
    if (workloads || on.has("isoc")) lic.push("M365 E5 or Defender Suite (covers Endpoint, Office 365, Identity, Cloud Apps)");
    else if (on.has("edr")) lic.push("Defender for Endpoint P2 (or M365 E5)");
    if (on.has("entrasuite")) lic.push("Entra Suite add-on (or M365 E7)");
    if (on.has("agent365")) lic.push("Agent 365 add-on (or M365 E7)");
  }
  if (!e5 && !e7Extras) lic.push("None beyond M365 E3");
  const azure: string[] = [];
  if (on.has("cloud")) azure.push("Defender for Cloud: per protected resource, per hour");
  if (on.has("workspace")) azure.push("Sentinel: per GB ingested (or commitment tier)");
  if (on.has("copilot")) azure.push(e5 ? "Security Copilot: included SCUs with E5/E7; extra SCUs only if you exceed them" : "Security Copilot: provisioned SCUs (no E5/E7 inclusion)");
  const ai: string[] = [];
  if (on.has("perception")) ai.push("Perception: pay-as-you-go, AI Flex Plan or MACC");
  return [
    { label: "Per-user licence", items: lic },
    { label: "Azure / SCU consumption", items: azure.length ? azure : ["None"] },
    { label: "AI consumption", items: ai.length ? ai : ["None"] },
  ];
}
