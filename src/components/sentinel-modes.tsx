const modes = [
  {
    title: "Sentinel in the Azure portal (not connected)",
    points: [
      "Sentinel keeps its own incident queue, separate from Defender",
      "Sentinel and Defender correlate separately (Fusion in Sentinel)",
      "Analysts switch between two portals to see one attack",
      "Supported only until 31 March 2027",
    ],
  },
  {
    title: "Sentinel connected to the Defender portal",
    points: [
      "One incident queue for SIEM and XDR",
      "Defender XDR's engine creates every incident, including from Sentinel rules",
      "Fusion and Microsoft incident creation rules are switched off",
      "Automation rules can run up to 10 minutes after the alert",
    ],
  },
];

const split = [
  ["Collect firewall, proxy and third-party logs", "Sentinel"],
  ["Detect and raise the alert (analytics rule with IP, host and user mapped)", "Sentinel"],
  ["Join the alert to the existing incident", "Defender XDR correlation engine"],
  ["Build the attack story, graph and entity pages", "Defender XDR"],
  ["Contain users and devices automatically", "Defender XDR (attack disruption via EDR and Entra)"],
  ["Act on non-Microsoft tools (block IP on firewall, open ticket)", "Sentinel automation rule or Logic App playbook"],
  ["Group related incidents into a case", "ISOC"],
];

export function SentinelModes() {
  return (
    <section aria-labelledby="sm-h" className="space-y-4 rounded-xl border border-border bg-card p-4">
      <h3 id="sm-h" className="text-sm font-semibold">Sentinel incidents: before and after connecting to the Defender portal</h3>
      <div className="grid gap-3 md:grid-cols-2">
        {modes.map((m) => (
          <div key={m.title} className="rounded-lg bg-muted p-3">
            <h4 className="text-sm font-semibold">{m.title}</h4>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-sm">{m.points.map((p) => <li key={p}>{p}</li>)}</ul>
          </div>
        ))}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse text-sm">
          <caption className="mb-2 text-left text-sm font-semibold">Who does what, once connected</caption>
          <thead>
            <tr>
              <th scope="col" className="border-b border-border p-2 text-left text-xs font-semibold">Step</th>
              <th scope="col" className="border-b border-border p-2 text-left text-xs font-semibold">Done by</th>
            </tr>
          </thead>
          <tbody>
            {split.map(([step, who]) => (
              <tr key={step}>
                <td className="border-b border-border p-2">{step}</td>
                <td className="border-b border-border p-2 font-medium">{who}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-100">
        <span className="font-semibold">No rule, no alert: </span>
        XDR correlates alerts, not raw logs. Data in Sentinel with no analytics rule, threat-intelligence match or custom detection on it never reaches the incident, and logs kept only in the data lake tier are for hunting, not real-time detection. A rule without entity mapping creates an alert XDR cannot join to the incident.
      </p>
    </section>
  );
}
