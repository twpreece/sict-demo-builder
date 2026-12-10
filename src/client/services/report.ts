// Build report: reads the app's own ledger (read only) and shows which assets it created, which are the most data rich,
// and which instance-wide records it created beyond the assets. Nothing here writes to the instance.
import { listRows, val } from "./api";
import { gatherStory, Agent } from "./story";

const H = () => ({ Accept: "application/json", "X-UserToken": (window as any).g_ck });
async function stats(table: string, query: string, groupBy: string): Promise<{ key: string; n: number }[]> {
  const u = `/api/now/stats/${table}?sysparm_count=true&sysparm_group_by=${groupBy}&sysparm_query=${encodeURIComponent(query)}`;
  const r = await (await fetch(u, { headers: H() })).json();
  return (r.result || []).map((x: any) => ({ key: (x.groupby_fields || []).map((f: any) => f.value).join("|"), n: parseInt(x.stats?.count || "0", 10) }));
}
async function count(table: string, query = ""): Promise<number> {
  const u = `/api/now/stats/${table}?sysparm_count=true&sysparm_query=${encodeURIComponent(query)}`;
  const r = await (await fetch(u, { headers: H() })).json(); return parseInt(r.result?.stats?.count || "0", 10);
}

export const SURFACES: Record<string, string> = {
  inventory: "Inventory list, Home Inventory widget, asset Overview and Details",
  lifecycle: "Lifecycle tab, Activity Center work, Home top action items and tasks overview",
  risk: "Risk heat map, regulatory classification (Home and Govern), asset relationship map",
  compliance: "Compliance score, posture for priority frameworks, policies and controls",
  monitor: "Monitor tab, Insights Monitor",
  script: "Monitor sessions, traces and spans (evaluated sessions list)",
  security: "Govern Security: security score, privileged agents, access issues",
  value: "Value and engagement tab, Insights Value and Engagement, Home AI value",
  people: "Owners, assignees, the AI Analysts group, usage by user",
};
export const TABLE_SURFACES: Record<string, string> = {
  sn_ai_sp_threat_analysis_result: "Security Post-runtime heat map and events",
  sn_ai_sp_threat_result_triage: "Security Overview event counts (Critical, High, Medium, Low)",
  sn_ai_sp_traceloop_guardrail_result: "Security Runtime tab (external agents)",
  cmdb_ci_function_mcp: "Settings, AI Gateway: MCP servers list",
  cmdb_mcp_product_model: "Settings, AI Gateway: MCP servers list",
  alm_mcp_digital_asset: "Settings, AI Gateway: MCP servers list",
  auth_server_connection: "Settings, AI Gateway: MCP servers list",
  sn_awh_mcp_policy_mapping: "Settings, AI Gateway: running or paused status",
  sn_ent_ai_tool: "AI Gateway server Tools tab",
  sn_awh_security_scan_status: "AI Gateway server Tools tab (scan status)",
  sn_value_usage_by_asset_department: "Insights, Engagement: usage by department",
  sn_value_country_usage: "Insights, Engagement: AI adoption by country",
  sn_ai_governance_asset_use_purpose: "Agent Overview and Details: Use and purpose",
};
const LABEL: Record<string, string> = { script: "sessions and traces", monitor: "monitor" };

export type AgentRow = { agent: Agent; rows: number; tables: number; byDomain: Record<string, number>; score: number; url: string };
export type Report = {
  company: string; generated: string; agents: AgentRow[]; best: { title: string; agent: string; why: string }[];
  shared: { domain: string; table: string; n: number }[]; totalLedger: number; sharedTotal: number;
  instance: { label: string; total: number; built: number }[];
};

export async function buildReport(profileId: string): Promise<Report> {
  const story = await gatherStory(profileId);
  const scope = `run.profile=${profileId}`;
  const total = await count("x_snc_aictdemo_ledger", scope);
  const agents: AgentRow[] = [];
  for (const a of story.agents) {
    const q = `${scope}^natural_keyLIKE${a.name}`;
    const g = await stats("x_snc_aictdemo_ledger", q, "domain,table_name");
    const byDomain: Record<string, number> = {}; let rows = 0;
    g.forEach(x => { const [d] = x.key.split("|"); byDomain[d] = (byDomain[d] || 0) + x.n; rows += x.n; });
    const tabs = ["inventory", "lifecycle", "risk", "monitor", "script", "security", "value"].filter(d => byDomain[d]).length;
    // richness: rows carry weight, and so does covering every area
    const score = Math.round(rows * 0.6 + tabs * 40 + a.sessions * 5 + a.controls * 2 + a.hours);
    agents.push({ agent: a, rows, tables: g.length, byDomain, score, url: `/now/nav/ui/classic/params/target/${encodeURIComponent("")}` });
  }
  agents.forEach(r => { r.url = r.agent.G ? `/aiux/aict/inventory/${r.agent.G}/overview` : ""; });
  agents.sort((x, y) => y.score - x.score);
  // records that belong to the whole instance rather than one agent
  const noAgent = story.agents.map(a => `^natural_keyNOT LIKE${a.name}`).join("");
  const sh = await stats("x_snc_aictdemo_ledger", `${scope}${noAgent}`, "domain,table_name");
  const shared = sh.map(x => { const [domain, table] = x.key.split("|"); return { domain, table, n: x.n }; }).sort((a, b) => b.n - a.n);
  const sharedTotal = shared.reduce((t, x) => t + x.n, 0);
  const ag = agents.map(r => r.agent), top = (f: (a: Agent) => number) => ag.slice().sort((x, y) => f(y) - f(x))[0];
  const best: Report["best"] = [];
  if (agents[0]) best.push({ title: "Most data rich overall", agent: agents[0].agent.name, why: `${agents[0].rows} records across ${Object.keys(agents[0].byDomain).length} areas, ${agents[0].agent.sessions} sessions, ${agents[0].agent.hours.toFixed(0)} hours saved, ${agents[0].agent.controls} controls.` });
  const v = top(a => a.hours); if (v) best.push({ title: "Best for the value story", agent: v.name, why: `${v.hours.toFixed(0)} hours saved over 30 days, about $${Math.round(v.savings).toLocaleString()} of value.` });
  const c = top(a => a.controls); if (c) best.push({ title: "Best for risk and compliance", agent: c.name, why: `${c.controls} controls, ${c.risk || "rated"} risk, compliance score ${c.complianceScore}%.` });
  const m = top(a => a.sessions * 100 - a.quality); if (m && m.sessions) best.push({ title: "Best for the Monitor trace story", agent: m.name, why: `${m.sessions} evaluated sessions, average quality ${m.quality.toFixed(0)}%${m.lowSession ? ", lowest session " + m.lowSession.n + " scored " + m.lowSession.q : ""}.` });
  const s = top(a => a.secScore != null ? 100 - (a.secScore || 0) + a.privileged * 10 : -1); if (s && s.secScore != null) best.push({ title: "Best for the security story", agent: s.name, why: `security score ${s.secScore}, ${s.privileged} privileged access, ${s.denied} denied attempts.` });
  const T = ["alm_ai_system_digital_asset", "sn_ai_governance_asset_governance_details", "sn_grc_ai_gov_ai_system", "sn_compliance_control", "sn_ai_observe_ai_session", "sn_value_ai_consumption", "sn_ai_sp_asset_security_status", "sn_ai_governance_assessment_task"];
  const LB: Record<string, string> = { alm_ai_system_digital_asset: "AI system assets", sn_ai_governance_asset_governance_details: "Governance records", sn_grc_ai_gov_ai_system: "GRC AI systems", sn_compliance_control: "Compliance controls", sn_ai_observe_ai_session: "Evaluated sessions", sn_value_ai_consumption: "Value cost rows", sn_ai_sp_asset_security_status: "Security status rows", sn_ai_governance_assessment_task: "Lifecycle tasks" };
  const instance: Report["instance"] = [];
  for (const t of T) {
    const tot = await count(t); const built = (await stats("x_snc_aictdemo_ledger", `${scope}^table_name=${t}`, "table_name")).reduce((x, y) => x + y.n, 0);
    instance.push({ label: LB[t], total: tot, built });
  }
  return { company: story.company, generated: story.generated, agents, best, shared, totalLedger: total, sharedTotal, instance };
}

const esc = (s: any) => String(s ?? "").replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c] as string));
export function reportHtml(r: Report, origin: string): string {
  const row = (x: AgentRow, i: number) => `<tr><td>${i + 1}</td><td>${x.url ? `<a href="${origin}${x.url}">${esc(x.agent.name)}</a>` : esc(x.agent.name)}</td><td>${esc(x.agent.vendor)}</td><td>${x.rows}</td><td>${Object.keys(x.byDomain).length}</td><td>${x.agent.sessions}</td><td>${x.agent.controls}</td><td>${x.agent.hours.toFixed(0)}</td><td>${x.score}</td></tr>`;
  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(r.company)} build report</title><style>body{font-family:Arial,sans-serif;color:#032d42;max-width:980px;margin:24px auto;padding:0 20px}h1{border-bottom:3px solid #62d84e}table{border-collapse:collapse;width:100%;font-size:13px;margin:8px 0 20px}th,td{border:1px solid #d9e0e3;padding:5px 8px;text-align:left}th{background:#eef2f4}.b{background:#eef6fb;border-left:4px solid #1e88c8;padding:8px 12px;margin:8px 0}</style></head><body><h1>${esc(r.company)}: what the SICT Demo Builder created</h1><p>Generated ${esc(r.generated)}. ${r.totalLedger.toLocaleString()} records tracked: ${(r.totalLedger - r.sharedTotal).toLocaleString()} belong to the ${r.agents.length} assets and ${r.sharedTotal.toLocaleString()} are instance-wide.</p>
<h2>Best agents to demo</h2>${r.best.map(b => `<div class="b"><b>${esc(b.title)}:</b> ${esc(b.agent)}<br>${esc(b.why)}</div>`).join("")}
<h2>Assets created, richest first</h2><table><thead><tr><th>#</th><th>Agent</th><th>Provider</th><th>Records</th><th>Areas</th><th>Sessions</th><th>Controls</th><th>Hours</th><th>Richness</th></tr></thead><tbody>${r.agents.map(row).join("")}</tbody></table>
<h2>Instance-wide data</h2><table><thead><tr><th>Area</th><th>Table</th><th>Records</th><th>Where it shows up</th></tr></thead><tbody>${r.shared.map(x => `<tr><td>${esc(x.domain)}</td><td>${esc(x.table)}</td><td>${x.n}</td><td>${esc(TABLE_SURFACES[x.table] || SURFACES[x.domain] || "")}</td></tr>`).join("")}</tbody></table>
<h2>This build against the whole instance</h2><table><thead><tr><th>Data</th><th>On the instance</th><th>Created by this app</th></tr></thead><tbody>${r.instance.map(x => `<tr><td>${esc(x.label)}</td><td>${x.total.toLocaleString()}</td><td>${x.built.toLocaleString()}</td></tr>`).join("")}</tbody></table></body></html>`;
}
