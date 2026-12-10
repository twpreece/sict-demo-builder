// Connector catalog shown in the UI. Keys must match the engine's vendor catalog.
export const CONNECTORS = [
  { key: "microsoft", name: "Microsoft", blurb: "Copilot Studio and Azure AI Foundry agents" },
  { key: "databricks", name: "Databricks", blurb: "Data, experiment and pipeline agents" },
  { key: "anthropic", name: "Anthropic", blurb: "Claude-based agents" },
  { key: "google", name: "Google", blurb: "Vertex and Gemini agents" },
  { key: "amazon", name: "Amazon", blurb: "Bedrock and AgentCore agents" },
  { key: "salesforce", name: "Salesforce", blurb: "Agentforce agents" },
  { key: "sap", name: "SAP", blurb: "Joule and finance agents" },
  { key: "ibm", name: "IBM", blurb: "Service and infrastructure agents" },
  { key: "servicenow", name: "ServiceNow", blurb: "Now Assist and AI agents built on the platform (mock assets)" },
];
export const DOMAINS = [
  ["readiness", "Readiness"], ["wipe", "Clear existing data"], ["people", "People"], ["connectors", "Connectors"], ["inventory", "Agents and governance"],
  ["lifecycle", "Lifecycle"], ["risk", "Risk and compliance"], ["compliance", "Compliance posture"], ["security", "Security"], ["monitor", "Monitor"], ["value", "Value"], ["script", "Step 2: finishing script"], ["verify", "Verify"],
];
export const emptyConfig = () => ({
  company: { name: "", short: "", industry: "", domain: "" },
  naming: { agentPattern: "{short} {vendor} {function} Agent" },
  connectors: [] as string[],
  employees: [] as any[],
  scale: { agentsPerConnector: 10, heroAssets: 10, sessionsPerAsset: 6, historyDays: 45 },
  riskMix: { low: 0.5, medium: 0.3, high: 0.15, critical: 0.05 },
  managedPct: 70,
  frameworks: ["nist_ai_rmf", "eu_ai_act"] as string[],
});
export function parseEmployees(text: string) {
  // One person per line: Name, email, title, department, role
  return text.split("\n").map(l => l.trim()).filter(Boolean).map(l => {
    const [name, email, title, department, role] = l.split(",").map(s => s.trim());
    return { name, email, title, department, role: role || "asset_owner" };
  }).filter(e => e.name && e.email);
}
export const FRAMEWORKS = [
  { key: "nist_ai_rmf", name: "NIST AI Risk Management Framework" },
  { key: "eu_ai_act", name: "EU AI Act" },
  { key: "iso_42001", name: "ISO/IEC 42001" },
  { key: "iso_23894", name: "ISO/IEC 23894" },
  { key: "owasp_llm", name: "OWASP Top 10 for LLM Applications" },
  { key: "colorado_ai", name: "Colorado AI Act" },
];

// Each dial feeds one or more SICT widgets. Values are plain numbers (percentages unless noted).
export type Dial = { key: string; label: string; unit: string; min: number; max: number; help: string };
export const DIAL_AREAS: { key: string; title: string; blurb: string; dials: Dial[] }[] = [
  { key: "inventory", title: "Inventory and assets", blurb: "Inventory list, asset types, Overview cards",
    dials: [
      { key: "aiSystemsPct", label: "AI systems", unit: "% of assets", min: 10, max: 100, help: "Share of inventory that are AI systems/agents." },
      { key: "modelsPct", label: "AI models", unit: "% of assets", min: 0, max: 60, help: "Share that are model assets." },
      { key: "mcpPct", label: "MCP servers", unit: "% of assets", min: 0, max: 40, help: "Share that are MCP servers (AI Gateway)." },
      { key: "datasetsPct", label: "Datasets", unit: "% of assets", min: 0, max: 40, help: "Share that are datasets." },
      { key: "managedPct", label: "Managed assets", unit: "% managed", min: 0, max: 100, help: "Managed vs unmanaged status in Inventory." },
    ] },
  { key: "lifecycle", title: "Lifecycle", blurb: "Lifecycle tab, onboarding playbook, Activity Center tasks",
    dials: [
      { key: "phaseDeployPct", label: "Deployed", unit: "% of assets", min: 0, max: 100, help: "Assets in the Deploy phase." },
      { key: "phaseAssessPct", label: "In assessment", unit: "% of assets", min: 0, max: 100, help: "Assets still being assessed (with open Impact Assessment tasks)." },
      { key: "phaseBuildPct", label: "In build", unit: "% of assets", min: 0, max: 100, help: "Assets in Build." },
      { key: "retiredPct", label: "Retired", unit: "% of assets", min: 0, max: 40, help: "Assets retired or deprecated." },
    ] },
  { key: "risk", title: "Risk and compliance", blurb: "Risk and compliance tab, heat map, compliance score, Risk page",
    dials: [
      { key: "complianceTarget", label: "Average compliance score", unit: "%", min: 20, max: 100, help: "Target for the compliance score widget across assets." },
      { key: "failingControlsPct", label: "Non-compliant controls", unit: "% of controls", min: 0, max: 80, help: "Share of controls shown as failing." },
      { key: "openIssuesPerAsset", label: "Open issues per asset", unit: "count", min: 0, max: 10, help: "Issues and policy exceptions tracked per asset." },
      { key: "controlsPerAgent", label: "Controls per agent", unit: "count", min: 4, max: 40, help: "Controls mapped to the selected frameworks and policies (Compliance posture cards)." },
      { key: "attestedPct", label: "Controls attested", unit: "% of controls", min: 0, max: 100, help: "Attestation completion." },
    ] },
  { key: "security", title: "Security", blurb: "Security tab, Security Overview, containment, access posture",
    dials: [
      { key: "securityScoreTarget", label: "AI asset security score", unit: "%", min: 20, max: 100, help: "Target for the security score gauge." },
      { key: "criticalEventsPer100", label: "Critical findings", unit: "per 100 assets", min: 0, max: 100, help: "Critical security events." },
      { key: "privilegedAgentsPct", label: "Privileged agents", unit: "% of agents", min: 0, max: 60, help: "Privileged AI agents widget." },
      { key: "dormantAgentsPct", label: "Dormant agents", unit: "% of agents", min: 0, max: 60, help: "Agents with no activity in 90+ days." },
      { key: "containedAgents", label: "Contained agents", unit: "count", min: 0, max: 20, help: "Agents shown as contained in the last 30 days." },
    ] },
  { key: "monitor", title: "Monitor and evaluations", blurb: "Monitor tab, sessions, quality and safety scores",
    dials: [
      { key: "qualityTarget", label: "Average quality score", unit: "%", min: 30, max: 100, help: "Quality score (task completion and answer relevancy)." },
      { key: "safetyTarget", label: "Average safety score", unit: "%", min: 30, max: 100, help: "Safety score (secrets and instruction adherence)." },
      { key: "flaggedSessionsPct", label: "Flagged sessions", unit: "% of sessions", min: 0, max: 60, help: "Sessions with prompt-injection or deviation findings." },
      { key: "sessionsPerAsset", label: "Sessions per asset", unit: "count", min: 1, max: 20, help: "Evaluated sessions kept per asset." },
    ] },
  { key: "value", title: "Value and usage", blurb: "Value page, usage, savings and engagement widgets",
    dials: [
      { key: "usageLevel", label: "Usage level", unit: "1 low to 5 high", min: 1, max: 5, help: "Volume of consumption and tokens." },
      { key: "adoptionGrowthPct", label: "Adoption growth", unit: "% over period", min: -20, max: 200, help: "Trend direction on usage widgets." },
      { key: "savingsPerAssetK", label: "Estimated savings per asset", unit: "$ thousand", min: 0, max: 500, help: "Net AI returns on the Value page." },
    ] },
];
export const defaultDials = (): Record<string, number> => ({
  aiSystemsPct: 70, modelsPct: 15, mcpPct: 8, datasetsPct: 7, managedPct: 70,
  phaseDeployPct: 60, phaseAssessPct: 20, phaseBuildPct: 12, retiredPct: 8,
  complianceTarget: 82, failingControlsPct: 15, openIssuesPerAsset: 2, controlsPerAgent: 12, attestedPct: 70,
  securityScoreTarget: 80, criticalEventsPer100: 10, privilegedAgentsPct: 15, dormantAgentsPct: 8, containedAgents: 2,
  qualityTarget: 78, safetyTarget: 90, flaggedSessionsPct: 8, sessionsPerAsset: 6,
  usageLevel: 3, adoptionGrowthPct: 40, savingsPerAssetK: 60,
});
export const PRESETS: { key: string; name: string; blurb: string; dials: Record<string, number> }[] = [
  { key: "balanced", name: "Balanced demo", blurb: "A healthy, believable estate", dials: {} },
  { key: "mature", name: "Mature governance", blurb: "Mostly managed, strong compliance and security", dials: { managedPct: 92, complianceTarget: 94, failingControlsPct: 5, securityScoreTarget: 92, criticalEventsPer100: 3, flaggedSessionsPct: 3, qualityTarget: 88, safetyTarget: 96, attestedPct: 95 } },
  { key: "risky", name: "Risky estate", blurb: "Many unmanaged assets, failing controls, active threats", dials: { managedPct: 38, complianceTarget: 58, failingControlsPct: 40, securityScoreTarget: 55, criticalEventsPer100: 35, privilegedAgentsPct: 30, dormantAgentsPct: 20, flaggedSessionsPct: 25, qualityTarget: 66, safetyTarget: 70, attestedPct: 35 } },
  { key: "early", name: "Early adopter", blurb: "Few assets, mostly in assessment", dials: { managedPct: 55, phaseDeployPct: 25, phaseAssessPct: 45, phaseBuildPct: 25, retiredPct: 5, complianceTarget: 70, usageLevel: 2, adoptionGrowthPct: 120 } },
];
