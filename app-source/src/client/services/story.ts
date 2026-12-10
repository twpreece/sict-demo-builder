// Demo story: reads what the Build created (read only) and writes a talk track in the presenter's own demo order.
// Formula taken from the presenter's AI Control Tower recordings: set expectations, home and AI search, inventory, one hero agent
// tab by tab (overview, details and relationship map, lifecycle, risk and compliance, monitor, value, security), roll-up, close, hard questions.
import { listRows, val, disp } from "./api";

type Row = any;
const num = (s: any) => { const n = parseFloat(String(s ?? "").replace(/[^0-9.\-]/g, "")); return isNaN(n) ? 0 : n; };
const money = (n: number) => "$" + (Math.abs(n) >= 100 ? Math.round(n).toLocaleString() : n.toFixed(2));
const esc = (s: any) => String(s ?? "").replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c] as string));
const chunk = <T,>(a: T[], n: number) => { const o: T[][] = []; for (let i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o; };
async function inRows(table: string, field: string, ids: string[], extra = "", fields = "", limit = 500): Promise<Row[]> {
  const out: Row[] = [];
  for (const c of chunk(ids, 40)) out.push(...(await listRows(table, `${field}IN${c.join(",")}${extra ? "^" + extra : ""}`, fields, limit)));
  return out;
}

export type Agent = {
  name: string; short: string; vendor: string; category: string; state: string; risk: string; riskScore: number;
  A: string; G: string; AS: string; CI: string; hours: number; actions: number; savings: number; cost: number;
  controls: number; compliant: number; frameworks: Record<string, [number, number]>; complianceScore: number;
  sessions: number; quality: number; safety: number; tokens: number; lowSession: { q: number; s: number; n: string } | null;
  secScore: number | null; privileged: number; denied: number; topUser: { name: string; cost: number; uses: number } | null; tasks: string[];
};
export type StoryData = { company: string; industry: string; short: string; connectors: string[]; frameworks: string[]; agents: Agent[]; instanceAssets: number; generated: string; story: Record<string, string> };

const INDUSTRY: Record<string, { regs: string; ask: string }> = {
  "energy and utilities": { regs: "NERC CIP, FERC oversight and state commission reporting", ask: "show me every place AI touches grid and market operations and prove it is controlled" },
  "financial services": { regs: "model risk management (SR 11-7), OCC and the EU AI Act for global entities", ask: "show me every model and agent that touches a customer decision and prove it is controlled" },
  "healthcare": { regs: "HIPAA, FDA software-as-a-medical-device guidance and the EU AI Act", ask: "show me every AI that touches patient data or care decisions and prove it is controlled" },
  "manufacturing": { regs: "ISO standards, product safety rules and the EU AI Act", ask: "show me every AI on the plant floor and in the supply chain and prove it is controlled" },
};
const industryFor = (i: string) => INDUSTRY[(i || "").toLowerCase()] || { regs: "the regulations that apply to your industry, including the EU AI Act and NIST AI RMF", ask: "show me every place AI touches your operations and prove it is controlled" };

export async function gatherStory(profileId: string): Promise<StoryData> {
  const prof = (await listRows("x_snc_aictdemo_profile", `sys_id=${profileId}`, "name,company,config", 1))[0];
  let cfg: any = {}; try { cfg = JSON.parse(val(prof?.config) || "{}"); } catch (e) { /* none */ }
  const company = cfg.company?.name || val(prof?.company) || "the customer";
  const short = cfg.company?.short || "";
  // The agents this app built: its own record of what it created.
  const led = await listRows("x_snc_aictdemo_ledger", `table_name=cmdb_ci_function_ai^run.profile=${profileId}`, "record_id", 200);
  const ciIds: string[] = Array.from(new Set<string>(led.map((r: Row) => val(r.record_id))));
  const cis = ciIds.length ? await inRows("cmdb_ci_function_ai", "sys_id", ciIds, "", "sys_id,name,asset", 200) : [];
  const A = cis.map((c: Row) => val(c.asset)).filter(Boolean);
  const [assets, gov, sys, ses] = await Promise.all([
    inRows("alm_ai_system_digital_asset", "sys_id", A, "", "sys_id,display_name,model_category,install_status,vendor"),
    inRows("sn_ai_governance_asset_governance_details", "asset", A, "", "sys_id,asset,inherent_risk_rating,risk_score,asset_state"),
    inRows("sn_grc_ai_gov_ai_system", "ai_system_digital_asset", A, "", "sys_id,ai_system_digital_asset,compliance_score"),
    inRows("sn_ai_observe_ai_session", "asset", cis.map((c: Row) => val(c.sys_id)), "", "asset,quality_score,safety_score,token_count,number,start_time", 1000),
  ]);
  const ASids = sys.map((s: Row) => val(s.sys_id)), Gids = gov.map((g: Row) => val(g.sys_id));
  const since = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
  const [calc, cons, users, ctl, secs, tasks] = await Promise.all([
    inRows("sn_value_calculated_data_v2", "asset", A, `accrual_period>=${since}`, "asset,value,usage", 2000),
    inRows("sn_value_ai_consumption", "ai_system", A, `accrual_date>=${since}`, "ai_system,cost", 2000),
    inRows("sn_value_ai_user_usage", "ai_system", A, `accrual_date>=${since}`, "ai_system,user_name,cost,invocations,assist_consumed", 2000),
    inRows("sn_grc_ai_gov_system_entity_to_authority_document", "ses_ai_system", ASids, "", "ses_ai_system,ad_common_name,control_status,control_sys_id", 3000),
    inRows("sn_ai_sp_asset_security_status", "ai_asset", A, "", "ai_asset,security_score,privileged_count,access_deny_count", 200),
    inRows("sn_ai_governance_assessment_task", "assessment_req.asset", Gids, "", "assessment_req,short_description", 500).catch(() => []),
  ]);
  const byAsset = (rows: Row[], f: string, id: string) => rows.filter(r => val(r[f]) === id);
  const agents: Agent[] = cis.map((ci: Row) => {
    const a = val(ci.asset), ciId = val(ci.sys_id), as = assets.find((x: Row) => val(x.sys_id) === a), g = gov.find((x: Row) => val(x.asset) === a), s = sys.find((x: Row) => val(x.ai_system_digital_asset) === a);
    const name = disp(ci.name) || disp(as?.display_name);
    const minutes = byAsset(calc, "asset", a).reduce((t, r) => t + num(val(r.value)), 0), hours = minutes / 60;
    const rows = ses.filter((r: Row) => val(r.asset) === ciId);
    const q = rows.map((r: Row) => num(val(r.quality_score))), sa = rows.map((r: Row) => num(val(r.safety_score)));
    const low = rows.slice().sort((x: Row, y: Row) => num(val(x.quality_score)) - num(val(y.quality_score)))[0];
    const seenCtl: Record<string, number> = {};
    const myCtl = ctl.filter((r: Row) => { if (val(r.ses_ai_system) !== val(s?.sys_id)) return false; const k = val(r.control_sys_id) || Math.random().toString(); if (seenCtl[k]) return false; seenCtl[k] = 1; return true; }), fw: Record<string, [number, number]> = {};
    myCtl.forEach((r: Row) => { const k = (disp(r.ad_common_name) || "Framework").replace(/\s+is Regulation.*$/i, ""); fw[k] = fw[k] || [0, 0]; fw[k][1]++; if (val(r.control_status) === "compliant") fw[k][0]++; });
    const sec = secs.find((r: Row) => val(r.ai_asset) === a);
    const uu = byAsset(users, "ai_system", a), perUser: Record<string, { cost: number; uses: number }> = {};
    uu.forEach((r: Row) => { const k = val(r.user_name) || disp(r.user_name); perUser[k] = perUser[k] || { cost: 0, uses: 0 }; perUser[k].cost += num(disp(r.cost)); perUser[k].uses += num(val(r.invocations)) || num(val(r.assist_consumed)); });
    const totalUses = Object.keys(perUser).reduce((t, k) => t + perUser[k].uses, 0), agentCost = byAsset(cons, "ai_system", a).reduce((t, r) => t + num(disp(r.cost)), 0);
    Object.keys(perUser).forEach(k => { if (!perUser[k].cost && totalUses) perUser[k].cost = agentCost * perUser[k].uses / totalUses; });   // user cost rows carry no amount in the demo data: share the agent's cost by use
    const top = Object.keys(perUser).sort((x, y) => perUser[y].uses - perUser[x].uses)[0];
    const gid = val(g?.sys_id);
    const tks = tasks.filter((t: Row) => true).map((t: Row) => disp(t.short_description)).filter(Boolean);
    return {
      name, short, vendor: disp(as?.vendor) || name.replace(short, "").trim().split(" ")[0], category: disp(as?.model_category), state: disp(as?.install_status), risk: (disp(g?.inherent_risk_rating) || "").replace(/\s*\(.*\)/, ""), riskScore: num(val(g?.risk_score)),
      A: a, G: gid, AS: val(s?.sys_id), CI: ciId, hours, actions: byAsset(calc, "asset", a).reduce((t, r) => t + num(val(r.usage)), 0), savings: hours * 15, cost: byAsset(cons, "ai_system", a).reduce((t, r) => t + num(disp(r.cost)), 0),
      controls: myCtl.length, compliant: myCtl.filter((r: Row) => val(r.control_status) === "compliant").length, frameworks: fw, complianceScore: myCtl.length ? Math.round((myCtl.filter((r: Row) => val(r.control_status) === "compliant").length * 100) / myCtl.length) : num(val(s?.compliance_score)),
      sessions: rows.length, quality: q.length ? q.reduce((x, y) => x + y, 0) / q.length : 0, safety: sa.length ? sa.reduce((x, y) => x + y, 0) / sa.length : 0, tokens: rows.reduce((t: number, r: Row) => t + num(val(r.token_count)), 0),
      lowSession: low ? { q: num(val(low.quality_score)), s: num(val(low.safety_score)), n: disp(low.number) } : null,
      secScore: sec ? num(val(sec.security_score)) : null, privileged: num(val(sec?.privileged_count)), denied: num(val(sec?.access_deny_count)),
      topUser: top ? { name: top, cost: perUser[top].cost, uses: perUser[top].uses } : null, tasks: Array.from(new Set(tks)).slice(0, 5),
    } as Agent;
  });
  return { company, industry: cfg.company?.industry || "", short, connectors: cfg.connectors || [], frameworks: cfg.frameworks || [], agents, story: cfg.story || {}, instanceAssets: agents.length, generated: new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" }) };
}

const say = (t: string) => `<blockquote>${t}</blockquote>`;
const stage = (t: string) => `<p class="stage">${t}</p>`;
const note = (cls: string, t: string) => `<div class="box ${cls}">${t}</div>`;
const sum = (a: Agent[], f: (x: Agent) => number) => a.reduce((t, x) => t + f(x), 0);
const sec = (id: string, title: string, mins: string, body: string) => `<section id="${id}"><h2>${esc(title)} <span class="mins">${mins}</span></h2>${body}</section>`;

export function buildTalkTrack(d: StoryData): string {
  const ag = d.agents.slice(), ind = industryFor(d.industry);
  const rank = (r: string) => (/critical/i.test(r) ? 4 : /high/i.test(r) ? 3 : /medium/i.test(r) ? 2 : 1), byValue = ag.slice().sort((x, y) => y.hours - x.hours), byRisk = ag.slice().sort((x, y) => rank(y.risk) - rank(x.risk) || y.hours - x.hours);
  const hero = (d.story.heroAgent && ag.find(a => a.name.toLowerCase().indexOf(d.story.heroAgent.toLowerCase()) >= 0)) || byValue[0] || ag[0], low = ag.filter(a => a.sessions).sort((x, y) => x.quality - y.quality)[0] || hero;
  const costly = ag.filter(a => a.topUser).sort((x, y) => (y.topUser as any).cost - (x.topUser as any).cost)[0];
  const vendors = Array.from(new Set(ag.map(a => a.vendor))).filter(Boolean), cats = Array.from(new Set(ag.map(a => a.category))).filter(Boolean);
  const totH = sum(ag, a => a.hours), totS = sum(ag, a => a.savings), totC = sum(ag, a => a.cost), totA = sum(ag, a => a.actions);
  const fwAll: Record<string, [number, number]> = {}; ag.forEach(a => Object.keys(a.frameworks).forEach(k => { fwAll[k] = fwAll[k] || [0, 0]; fwAll[k][0] += a.frameworks[k][0]; fwAll[k][1] += a.frameworks[k][1]; }));
  const fwText = Object.keys(fwAll).map(k => `${k} (${fwAll[k][0]} of ${fwAll[k][1]} controls compliant)`).join(" and ") || "your chosen frameworks";
  const high = ag.filter(a => /high|critical/i.test(a.risk)), avgComp = ag.length ? Math.round(sum(ag, a => a.complianceScore) / ag.length) : 0;
  const hn = hero ? esc(hero.name) : "the hero agent", co = esc(d.company);
  const parts: string[] = [];
  const st = d.story || {}, has = (k: string) => (st[k] || "").trim(), lines = (k: string) => has(k).split("\n").map(x => x.trim()).filter(Boolean);
  const mine = [has("pain") ? `<li><b>What started this:</b> ${esc(has("pain"))}</li>` : "", has("priorities") ? `<li><b>Their priorities:</b> ${esc(has("priorities"))}</li>` : "", has("success") ? `<li><b>How they measure success:</b> ${esc(has("success"))}</li>` : "", has("audience") ? `<li><b>In the room:</b> ${esc(has("audience"))}</li>` : "", lines("mustShow").length ? `<li><b>They asked to see:</b> ${lines("mustShow").map(esc).join("; ")}. Move these to the front.</li>` : "", has("competitor") ? `<li><b>Comparing against:</b> ${esc(has("competitor"))}</li>` : ""].filter(Boolean).join("");

  parts.push(sec("open", "Opening: set expectations", "3m", `
    ${mine ? note("check", `<b>About this customer (from your answers)</b><ul>${mine}</ul>Open by repeating their own words back to them.`) : ""}
    <p class="stage">Before sharing your screen. Talk to the room first.</p>
    ${say(`Before I share my screen, I want to set expectations so we use this time well. Super Intelligent Control Tower (SICT) is a single place to inventory, govern and audit every AI system your organization uses or builds. Think of it as the CMDB for AI: <b>what AI do we have, who owns it, how risky is it, is it compliant, and can we prove it.</b>`)}
    ${say(`What it is not: it is not an MLOps platform that trains models, and it is not a network sniffer for shadow AI. I'll be explicit about the boundaries as we go, because that is more useful to you than pretending it does everything.`)}
    ${say(`For ${co}, the question this answers is the one your auditors and your board will ask: <i>${esc(ind.ask)}</i>. You operate under ${esc(has("regulators") || ind.regs)}, so a defensible answer matters.`)}
    ${say(`Two ground rules. Stop me whenever you want, and push on anything that sounds like marketing. I would rather be honest about gaps than oversell.`)}
    ${note("check", "<b>Audience check.</b> Ask who is in the room and which of these matters most: inventory, risk and compliance, runtime security, or value. Then spend extra time there. In your recorded demos this is where you tailor the order.")}`));

  parts.push(sec("data", "What is in this demo and what it is not", "1m", `
    ${note("warn", `<b>Read this once before you present.</b> Everything below is demo data created by the SICT Demo Builder for ${co}. It is realistic and internally consistent, but it is not ${co}'s live environment. Say "this is a demo instance with representative data" if asked.`)}
    <p>The build contains <b>${ag.length} agents</b> from <b>${vendors.length} providers</b> (${esc(vendors.join(", ") || "n/a")}), across ${esc(cats.join(" and ") || "AI categories")}. Last 30 days: <b>${totH.toFixed(0)} hours saved</b>, <b>${money(totS)}</b> of value at the persona rate of $15 an hour, <b>${money(totC)}</b> of AI cost, <b>${totA.toLocaleString()}</b> AI actions. Frameworks: ${esc(fwText)}.</p>`));

  parts.push(sec("home", "Home and AI search", "2m", `
    ${stage("Open the AI Control Tower home page. Point at the search box at the top.")}
    ${say(`This is the new AI experience. This box is a built-in assistant. Somebody from another team asks what your most productive AI asset is, and you do not have to go hunting. You just ask.`)}
    ${stage(`Type: <b>"What is our most productive AI asset?"</b> This is a product instance, so give it a second to load. It will show the skills it invokes before it answers.`)}
    ${say(`Expect it to point at <b>${hn}</b>${hero ? `, with about <b>${hero.hours.toFixed(0)} hours</b> saved in the last 30 days` : ""}. You can see the skills it used: task overview, relevant sources, the asset schema. It is reading your data, not guessing.`)}
    ${stage("Scroll the home page: recommendations, inventory by state, net AI returns, governance posture, regulatory risk classification.")}
    ${say(`The recommendations are generated from your live data by workflows and agents: the most impactful things to fix first. Below that, inventory by state, net AI returns, and a governance posture across quality, safety, security, compliance and risk.`)}`));

  parts.push(sec("act", "Activity Center and recommendations", "2m", `
    ${stage("Left navigation: Activity Center. Show the Work tab, then Recommendations.")}
    ${say(`Seeing a problem is only half of governance, so every finding here comes with a way to act on it. <b>Activity Center</b> is one workspace for lifecycle tasks, security tasks, change and offboarding requests, and AI recommendations. The Work tab splits into <b>Assigned to you, Team, Unassigned</b> and <b>Submitted by you</b>, so you can see what is yours, what your team owns, and what nobody has claimed.`)}
    ${say(`Recommendations are generated from your data and ranked by your role, severity, confidence and age. Each one supports an outcome: drive AI productivity, improve AI governance, improve inventory signal, monitor security, or monitor risk and compliance. You resolve one of three ways: <b>Automate with Otto</b> (an unsupervised agent does the routine work), <b>Manage with Otto</b> (a supervised agent proposes steps and you accept, refine or reject each one), or <b>Open</b> (jump to the record and fix it yourself).`)}
    ${stage(`Example from this build: ${high.length} agents are rated high risk or above, so expect lifecycle and review recommendations for them. Pick one and show the three resolution options.`)}
    ${note("caveat", "<b>State it honestly.</b> The conversational assistant is in preview. Say what you see working today and what is still rolling out.")}`));

  parts.push(sec("inventory", "AI asset inventory", "4m", `
    ${stage("Inventory, then All.")}
    ${say(`Everything lives here. Hyperscalers and other connections feed it, and the point is you do not maintain a spreadsheet. AI assets here means literally anything AI touches: AI systems, agents, models, MCP servers, datasets and prompts.`)}
    ${say(`For ${co} this build shows <b>${ag.length} agents</b> from ${esc(vendors.join(", "))}. A big list is useless, so use <b>refine results</b>: managed status, risk classification, state. Apply it and the list narrows to what matters.`)}
    <ul><li>Filter by <b>managed</b> and by <b>risk classification</b>. ${high.length} of ${ag.length} agents are rated high risk or above.</li><li>Switch between AI systems, AI models, MCP servers, datasets and prompts.</li><li>Use AI search: "agents updated this week", or a keyword for an asset tag.</li></ul>
    ${say(`Notice the provider column. Whether it is ${esc(vendors[0] || "one vendor")}${vendors[1] ? ` or ${esc(vendors[1])}` : ""}, it is one inventory. This is not restricted to governing ServiceNow. If a connection is set up, you see the agent from the other platform too.`)}
    ${note("caveat", "<b>Honest small print.</b> Discovery depends on the connections you configure. It finds what the connected platforms expose. It does not sniff your network for unknown AI.")}`));

  if (hero) {
    parts.push(sec("hero", `Walk one agent end to end: ${hero.name}`, "12m", `
      ${stage(`Open <b>${hn}</b> (${esc(hero.vendor)}, ${esc(hero.category || "AI agent")}, ${esc(hero.state || "deployed")}). This is your hero: highest value in the data.`)}
      ${say(`The value of opening a single agent is that you stop looking at one giant bucketed list of how the business is performing with AI and see this one agent's governance, productivity, returns, risk and life cycle in one place.`)}
      <h3>Overview</h3>
      ${say(`At the top: the asset tag you can search, the asset type and the provider. <b>Needs attention</b> surfaces anything that requires action, for example a low risk score or a security issue. Productivity gains: <b>${hero.hours.toFixed(0)} hours</b> and <b>${money(hero.savings)}</b> in the last 30 days.`)}
      <h3>Details and the asset relationship map</h3>
      ${say(`Details holds documentation and attachments, so if the person who built this agent leaves, the knowledge stays. Then the <b>asset relationship map</b>. This is the most important thing between discovery and governance: you see what this agent touches and which tools and models make it up.`)}
      ${say(`Here is why it matters. If one of its tools is connected to a model that a regulator later outlaws, you see it here and fix it before it becomes a fine, instead of finding out afterwards.`)}
      <h3>Lifecycle</h3>
      ${say(`When an asset moves to managed it goes through reviews before it goes live: ${esc(hero.tasks.length ? hero.tasks.join(", ") : "architecture review, risk assessment and stakeholder review")}. These are out of the box, and you configure which assessments an agent must pass before build, test and deploy. Then the plan tab for goals: strategize, prioritize, execute.`)}
      <h3>Risk and compliance</h3>
      ${say(`Regulatory risk classification: <b>${esc(hero.risk || "rated")}</b>. Compliance posture for your priority frameworks: <b>${hero.compliant} of ${hero.controls} controls compliant</b>${Object.keys(hero.frameworks).length ? " (" + Object.keys(hero.frameworks).map(k => `${esc(k)} ${hero.frameworks[k][0]} of ${hero.frameworks[k][1]}`).join(", ") + ")" : ""}, compliance score <b>${hero.complianceScore || avgComp}%</b>. The score is determined from the controls mapped to each framework. It is not a guess.`)}
      ${say(`Then the heat map: it plots risk against control effectiveness, so you can find high risks with ineffective controls. You can bring your own policies and have them surface in the compliance score.`)}
      ${stage("If asked where the frameworks come from: NIST and EU AI Act ship out of the box. Customers can add their own policies.")}
      <h3>Monitor</h3>
      ${say(`This is how people actually use the agent: average quality and safety, agent activity, and the evaluated sessions. ${hero.sessions ? `This agent has <b>${hero.sessions} evaluated sessions</b> with an average quality of <b>${hero.quality.toFixed(0)}%</b> and safety of <b>${hero.safety.toFixed(0)}%</b>.` : ""}`)}
      ${hero.lowSession ? stage(`Story beat: open the lowest-scoring session, <b>${esc(hero.lowSession.n)}</b> (quality ${hero.lowSession.q}, safety ${hero.lowSession.s}). Say: "quality dipped, and I don't want my agents performing poorly, so I open the trace."`) : ""}
      ${say(`Score colors are red 0 to 50, orange 51 to 75 and green 76 to 100. The data sources table on each score card shows every metric, its weight and its score, and the score is a weighted average. In the trace you see the span, which models were invoked, the tasks, the input, the output and the raw payload, plus token usage, so you can see what is using the most tokens, and scores for task completion, answer relevancy and secrets detection.`)}
      ${note("limit", "<b>Limit to state clearly.</b> Trace data depends on the connectors that are sending traces. In this demo instance the score cards at the top of Monitor can show no data even though the evaluated sessions list is populated. If that happens, go straight to the sessions list and the trace.")}
      <h3>Value and engagement</h3>
      ${stage("Value and engagement tab. If asked how cost is built: it comes from the Cost setup (average hourly rate, token pricing per LLM vendor, cost for non-integrated vendors).")}
      ${say(`Productivity gains, net AI returns, total AI actions (<b>${hero.actions.toLocaleString()}</b>), total AI cost (<b>${money(hero.cost)}</b>) and usage by user and department. Net AI returns is value minus cost: about <b>${money(hero.savings - hero.cost)}</b> over 30 days.`)}
      ${hero.topUser ? say(`Usage by user is where finance gets interested. In this data, <b>${esc(hero.topUser.name)}</b> is the heaviest user, with ${hero.topUser.uses} uses costing about <b>${money(hero.topUser.cost)}</b> (${money(hero.topUser.uses ? hero.topUser.cost / hero.topUser.uses : 0)} a use). If someone should not be on an expensive agent, you can see it and advise them to stop, and save cost across the department.`) : ""}
      <h3>Security</h3>
      ${stage("Govern, then Security. Walk the four tabs: Overview, Design-time, Runtime, Post-runtime. Mention the agent map and the privileged and dormant agent counts.")}
      ${say(`${hero.secScore != null ? `Security score <b>${hero.secScore}</b>, with <b>${hero.privileged}</b> privileged accesses and <b>${hero.denied}</b> denied attempts.` : "Security shows access issues and privileged activity for this agent."} This is where identity partners plug in to track non-human and human identities toward least privilege. Runtime shows active blocking of attempts on the agent, and you choose which events you monitor. For example you do not have to monitor prompt injection if you do not care about it.`)}
      ${note("limit", "<b>Limit to state clearly.</b> ServiceNow works with your security tools, side by side with them, rather than replacing them. Say which integrations are live today and which are on the roadmap.")}`));
  }

  const rows = ag.map(a => `<tr><td>${esc(a.name)}</td><td>${esc(a.vendor)}</td><td>${esc(a.category)}</td><td>${esc(a.risk)}</td><td>${a.hours.toFixed(0)}</td><td>${money(a.savings)}</td><td>${money(a.cost)}</td><td>${a.compliant}/${a.controls}</td><td>${a.sessions}</td><td>${a.quality ? a.quality.toFixed(0) : "-"}</td></tr>`).join("");
  parts.push(sec("gw", "Connections, AI Gateway and what is coming", "3m", `
    ${stage("Settings, then Integrations. Show Connectors and Traces. Then the AI Gateway page.")}
    ${say(`The inventory fills itself. <b>Connectors</b> scan platforms such as AWS Bedrock, Azure AI Foundry, Google Vertex AI, Copilot Studio, Salesforce and n8n, and add what they find as unmanaged assets that you then move to managed. For runtime quality and safety you add a <b>trace connection</b> for AWS AgentCore, Azure Foundry or GCP Vertex AI. It needs a credential, a collection frequency and a MID Server, with no code changes to the agent. For agents on other frameworks you send traces with the Traceloop SDK and an API key.`)}
    ${say(`<b>AI Gateway</b> is the control point for MCP servers. You can pause or resume all traffic, or pause one server on its own, switch tool auto-activation and auto-deactivation of vulnerable tools, and turn on the built-in <b>Data Sensitivity Check</b> policy per server.`)}
    ${note("check", "<b>What is live versus coming.</b> Governance, lifecycle, risk and compliance, monitoring and value are in the product now. On the roadmap and not yet to be promised in the room: the headless SICT MCP server for Claude and ServiceNow Arc, shadow AI detection through Armis and the endpoint agent, and agent maps with access intelligence. Check the latest roadmap slide before you present.")}`));

  parts.push(sec("rollup", "Roll up to the portfolio", "3m", `
    ${stage("Back to Home, then Insights.")}
    ${say(`Everything we just saw for one agent rolls up. Across <b>${ag.length} agents</b>: <b>${totH.toFixed(0)} hours</b> saved, <b>${money(totS)}</b> of value against <b>${money(totC)}</b> of cost, and ${high.length} agents rated high risk or above that need the most attention. The riskiest is <b>${esc(byRisk[0]?.name || "")}</b>.`)}
    ${say(`That is the point of one control tower: the same data gives the engineer a trace, the risk officer a heat map, finance a return, and the board a single answer.`)}
    <table><thead><tr><th>Agent</th><th>Provider</th><th>Type</th><th>Risk</th><th>Hours</th><th>Value</th><th>Cost</th><th>Controls ok</th><th>Sessions</th><th>Avg quality</th></tr></thead><tbody>${rows}</tbody></table>`));

  const wrow = (where: string, w: string, say_: string) => `<tr><td>${where}</td><td><b>${w}</b></td><td>${say_}</td></tr>`;
  const wd = [
    ["Home", "Top action items", `The most important recommendations and lifecycle tasks, in tabs for recommendations, assigned to you and unassigned. Start every session here.`],
    ["Home", "Inventory", `Total assets split into managed and unmanaged. In this build ${ag.length} agents are managed and governed.`],
    ["Home", "Governance posture summary", `Managed assets across quality, safety, security, compliance and residual risk avoidance. Point at the dimension with the most Low or NA and say that is where you would start.`],
    ["Home", "Regulatory risk classification", `Assets grouped as unacceptable, high, medium or low. Here ${high.length} of ${ag.length} agents are high or above.`],
    ["Home", "AI value", `Total return of managed assets and the change from the last period. Open it for per-asset contribution. About ${money(totS)} of value against ${money(totC)} of cost over 30 days in this build.`],
    ["Home", "Tasks overview", `Workload by team member or by asset: average review time, overdue, not started, in progress, completed. Shows who is overloaded.`],
    ["Activity Center", "Work tabs and Recommendations", `Assigned to you, Team, Unassigned, Submitted by you, and the ranked recommendation cards with Automate, Manage or Open.`],
    ["Plan", "Strategize: alignment gauge, Targets, Goals, Strategic priorities, Goals and targets list", `How many AI systems are aligned to at least one strategic goal, and the red, yellow and green health of targets, goals and priorities. Needs a Strategic Portfolio Management license.`],
    ["Plan", "Prioritize: total intake and ownerless demands, ideas, feedback", `AI-related intake in one place, with flags for items nobody owns that could stall. Filter by strategic priority, AI system or department.`],
    ["Plan", "Execute: project and epic donuts and lists", `Delivery status of AI projects and epics, grouped by state or priority, with project manager and percent complete.`],
    ["Inventory", "Asset list, refine results, type tabs", `AI systems, models, MCP servers, datasets and prompts, filtered by managed status, risk and state.`],
    ["Asset record", "Overview: Top action items, AI governance radar, Key details, Productivity gains, Activity", `The radar shows quality, safety, security, compliance and residual risk for one asset. Key details show asset type, provider, business application and use and purpose. Productivity gains show hours and money saved for this agent.`],
    ["Asset record", "Details: use and purpose, asset relationship map, attachments", `Intended outcome, autonomy level and human involvement drive the risk class. The relationship map shows models, prompts, datasets and tools this agent touches.`],
    ["Asset record", "Lifecycle: Onboard, Maintain, Retire and the playbook tasks", `Reviews every agent passes before it goes live. In this build: ${hero && hero.tasks.length ? esc(hero.tasks.join(", ")) : "architecture, risk and stakeholder reviews"}.`],
    ["Asset record", "Plan tab", `Goals, demands and projects linked to this one agent. Only shows when Strategic Planning is installed.`],
    ["Asset record", "Risk and compliance: aggregated risk rating, compliance score, regulatory classification, compliance posture for priority frameworks, risk heat map, governance records", `Inherent risk, control effectiveness and residual risk for one agent. For ${hero ? esc(hero.name) : "the hero agent"}: compliance score about ${hero ? hero.complianceScore || avgComp : avgComp}% against ${esc(fwText)}.`],
    ["Govern > Risk and compliance", "Portfolio compliance score, regulatory risk chart, posture for priority frameworks, top action items", `The same widgets at portfolio level. The score is the share of controls in a compliant state across mapped frameworks.`],
    ["Asset record", "Monitor: quality score card, safety score card, asset monitoring details, agent activity chart, recent evaluated sessions", `Averages across evaluated sessions with the data sources table behind each score, sample rate and retention, a trend of every metric, and a session list to open. ${hero && hero.sessions ? hero.sessions + " sessions in this build." : ""}`],
    ["Insights > Monitor", "Top action items, AI systems, Asset types, Quality, Safety, AI systems ranked by score, Monitor agent activity", `Portfolio-wide scores and a ranked list of the weakest systems. The safety card only fills for external AI systems that return scored sessions.`],
    ["Insights > Monitor", "Evaluated sessions: systems chart and session list", `Compare quality and safety by system and sort sessions to find the worst. Open one to see session, trace and span detail with the judge's reasoning.`],
    ["Asset record", "Value and engagement: productivity gains, net AI returns, total AI actions, AI cost, usage by user and department", `Hours and money saved, cost and net returns for one agent, plus who uses it.`],
    ["Insights > Value", "Productivity gains, Total AI cost, Net AI returns, Value breakdown by system, AI system usage by vendor, Persona mix, Model performance, Platform spread", `Executive value view. Value is productivity times usage times time saved times quality. Net returns is benefits minus cost.`],
    ["Insights > Engagement", "Total AI actions, AI systems with no usage, Usage by department, AI adoption by country, Top 5 AI systems by department", `Adoption: who is using AI and where it is not landing. High actions with few users can mean power-user dependence.`],
    ["Govern > Security", "Overview: Top action items, AI asset security score, Agent map, Access issues, Privileged AI agents, Dormant AI agents, MCP client metrics", `Security posture of managed assets and who has elevated or unused access.${hero && hero.secScore != null ? " Hero agent security score " + hero.secScore + "." : ""}`],
    ["Govern > Security", "Design-time: model vulnerabilities, validation findings, successful attacks, top threat categories", `Exposure of external models from connected AI security tools. Some cards need an extra security exposure plugin.`],
    ["Govern > Security", "Runtime: sensitive data input, sensitive data anonymized, offensive content blocked, prompt injection blocked", `Real-time blocking. Internal and external agents can be compared. External agents need a trace connection.`],
    ["Govern > Security", "Post-runtime: top AI asset security events heat map", `Events by OWASP category and month. Click a cell to list the events.`],
    ["Settings > AI Gateway", "Overview, Tools, Policies", `Pause or resume MCP traffic, tool auto-activation, and the Data Sensitivity Check policy per server.`],
  ];
  parts.push(sec("widgets", "Widget-by-widget cheat sheet", "reference", `
    <p>One line for every widget you may land on. Use it to answer "what is this?" without leaving the flow. Cards that depend on connected services are called out in the main sections.</p>
    <table><thead><tr><th>Where</th><th>Widget</th><th>What to say</th></tr></thead><tbody>${wd.map(r => wrow(r[0], r[1], r[2])).join("")}</tbody></table>`));

  parts.push(sec("close", "Close", "2m", `
    ${say(`To summarize: one inventory of every AI asset across providers; a life cycle each agent must pass before it goes live; risk and compliance against ${esc(fwText)}; monitoring down to the trace; and value, cost and security per agent.`)}
    ${say(`Is this landing? Is this something you see as valuable for ${co}, and if not, where would you want to see improvement? I would rather hear that now.`)}
    ${stage("Stop and listen. Write down what they pick as the pillar that matters most. Offer a follow-up deep dive on that pillar.")}`));

  parts.push(sec("qa", "Hard questions and honest answers", "5m", `
    <ul class="qa">
      <li><b>What does it cost to run?</b> ${say(`Value and cost are configured in Settings: the average hourly rate, token pricing for each connected LLM vendor, and cost for vendors that are not integrated. Net AI returns is productivity value minus cost.`)}</li>
      <li><b>Does it need Strategic Portfolio Management?</b> ${say(`Only the Plan area does. It needs a Strategic Portfolio Management license, and the Plan tab does not show without it.`)}</li>
      <li><b>Is this live data?</b> ${say(`This is a demo instance with representative data built for ${co}. In production the same screens read your connected platforms.`)}</li>
      <li><b>Does it work with platforms that are not ServiceNow?</b> ${say(`Yes. The inventory takes connections to other platforms, and you can see that agent, its provider and its map in the same place.`)}</li>
      <li><b>Is the compliance score a guess?</b> ${say(`No. It is calculated from the controls mapped to each framework, and I can send you the framework behind it.`)}</li>
      <li><b>Do we need an IRM or GRC platform first?</b> ${say(`Not mandatory. Having it built out makes the story stronger, because your policies and controls then surface in the compliance score.`)}</li>
      <li><b>What if we do not want to deal with an agent?</b> ${say(`You can reject or deactivate it from here.`)}</li>
      <li><b>How does it integrate with our security tools?</b> ${say(`They work with the control tower rather than beside it. I will confirm exactly which integrations are live today.`)}</li>
      <li><b>What about tokens and cost?</b> ${say(`Input, output and total runtime tokens are shown per session, and cost rolls up per agent, per user and per department${costly ? ` (in this data ${money(costly.cost)} over 30 days for ${esc(costly.name)})` : ""}.`)}</li>
    </ul>
    ${note("caveat", "<b>Do not promise</b> anything on the roadmap in the room. Say what is live, what is configurable, and what you will confirm after the call.")}`));

  const nav = ["open", "data", "home", "act", "inventory", hero ? "hero" : "", "gw", "rollup", "widgets", "close", "qa"].filter(Boolean).map(id => `<a href="#${id}">${id}</a>`).join(" ");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${co} SICT demo talk track</title>
<style>
:root{--green:#62d84e;--ink:#032d42;--teal:#00667b;--line:#d9e0e3;--bg:#f7f9fa}
*{box-sizing:border-box}body{font-family:"Source Sans 3","Source Sans Pro",Arial,sans-serif;color:var(--ink);background:var(--bg);margin:0;line-height:1.55}
header{background:var(--ink);color:#fff;padding:28px 40px}header h1{margin:0 0 4px;font-size:28px}header p{margin:0;color:#c9dbe2}
main{max-width:920px;margin:0 auto;padding:24px 28px 60px}nav{margin:0 0 18px;font-size:13px}nav a{margin-right:10px;color:var(--teal)}
section{background:#fff;border:1px solid var(--line);border-radius:14px;padding:18px 24px;margin:0 0 16px}
h2{margin:0 0 10px;font-size:21px;border-bottom:3px solid var(--green);padding-bottom:6px}h3{margin:16px 0 4px;color:var(--teal)}.mins{float:right;font-size:13px;font-weight:600;color:var(--teal)}
blockquote{margin:10px 0;padding:10px 14px;border-left:4px solid #1e88c8;background:#eef6fb;border-radius:0 8px 8px 0}
.stage{font-style:italic;border:1px dashed #9db4bd;border-radius:8px;padding:6px 12px;color:#355;margin:10px 0}
.box{border-radius:8px;padding:10px 14px;margin:12px 0}.check{background:#e3f4f4;border:1px solid #9fd3d6}.warn,.caveat{background:#fff4de;border:1px solid #f0cf8a}.limit{background:#fde8e8;border:1px solid #efa9a9}
table{width:100%;border-collapse:collapse;font-size:12.5px;margin-top:10px}th,td{border:1px solid var(--line);padding:5px 7px;text-align:left}th{background:#eef2f4}
.qa li{margin:10px 0}footer{text-align:center;font-size:12px;color:#5b6f78;padding:20px}
@media print{header{background:#fff;color:#000}section{break-inside:avoid;border:none}nav{display:none}}
</style></head><body>
<header><h1>${co}: Super Intelligent Control Tower demo talk track</h1><p>Built from the demo data on this instance, in the order you demo. Generated ${esc(d.generated)} · ${ag.length} agents · about 35 minutes plus questions</p></header>
<main><nav>${nav}</nav>
<section style="border:2px solid #f0cf8a;background:#fff4de"><h2 style="border-color:#f0cf8a">Read this first: this is a starting point</h2><p>This talk track is a <b>skeleton for your win story</b>, not the whole story. It turns the demo data into a clean order of events, but it will not get you all the way there. Do not rely on it alone. Before you present, add what only you know: the customer's own words and priorities, their real use cases and numbers, what you learned in discovery, the objections you expect, and the latest product and roadmap status. Rehearse it, cut what does not fit the room, and make it sound like you.</p></section>
<section><h2>How to use this</h2><p><b>Blue boxes</b> are what you say. <i>Dashed lines</i> are what you do on screen. <b style="color:#0a6b6b">Teal</b> boxes are audience check points. <b style="color:#9a6a00">Amber</b> boxes are caveats. <b style="color:#a12b2b">Red</b> boxes are limits to state out loud. Numbers are taken from the data this build created.</p></section>
${parts.join("\n")}
<footer>A starting skeleton, not a finished script. Add your customer story before you present.<br>Prepared with the SICT Demo Builder · From / By Richard Runfola · &copy; 2026 ServiceNow, Inc. All rights reserved.</footer></main></body></html>`;
}
