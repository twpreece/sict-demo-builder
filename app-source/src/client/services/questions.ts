// Questions that sharpen the demo, grouped by AREA. Every question is optional: a blank answer means "use a sensible default",
// and the Build fills every area either way. "live" means the answer already changes the data the Build writes; the rest sharpen the talk track.
export type Q = { key: string; label: string; hint: string; type?: "text" | "number" | "area"; example?: string; live?: boolean };
export type Group = { id: string; title: string; feeds: string; qs: Q[] };

export const GROUPS: Group[] = [
  { id: "story", title: "1. The customer story", feeds: "Opening and close of the talk track, hero agent", qs: [
    { key: "priorities", label: "Their top priorities, in their words", hint: "Repeated back in the opening.", type: "area" },
    { key: "pain", label: "What started this conversation?", hint: "An audit finding, an incident, a regulator letter, a board question.", type: "area" },
    { key: "regulators", label: "Regulators and standards that apply", hint: "Replaces the industry default.", example: "NERC CIP, FERC, EU AI Act" },
    { key: "success", label: "How will they measure success?", hint: "Hours saved, audit findings closed, time to approve an agent." },
    { key: "heroAgent", label: "Which agent should be the hero?", hint: "Name or part of it. Blank picks the agent with the most value." },
    { key: "mustShow", label: "Features they asked to see", hint: "One per line. They move to the front of the track.", type: "area" },
  ] },
  { id: "govern", title: "2. Governance and risk", feeds: "Lifecycle, risk heat map, compliance, Activity Center", qs: [
    { key: "rkHigh", label: "Which agents are high risk, and why?", hint: "One per line: agent, reason. Blank follows the risk mix on the customer page.", type: "area" },
    { key: "rkGaps", label: "Control gaps you want to point at", hint: "For example no human oversight evidence, missing data governance.", type: "area" },
    { key: "rkPolicies", label: "Their own policy names", hint: "One per line, shown next to the frameworks.", type: "area" },
    { key: "lcStuck", label: "How many agents should look stuck in review?", hint: "Creates overdue tasks and recommendations.", type: "number" },
  ] },
  { id: "monitor", title: "3. Monitoring and quality", feeds: "Monitor cards, sessions and traces", qs: [
    { key: "moDip", label: "Which agent has the quality drop, and what caused it?", hint: "For example Contract Reviewer fell from 88 to 54 because the wrong tool was chosen.", type: "area" },
    { key: "moPrompt", label: "A realistic user request and the wrong answer", hint: "Shown as the trace input and output.", type: "area" },
    { key: "moTarget", label: "Average quality and safety you want (%)", hint: "For example 82 and 91." },
  ] },
  { id: "security", title: "4. Security", feeds: "Security overview events, Runtime and Post-runtime tabs", qs: [
    { key: "poMonthly", label: "Security events per category per month (last 6 months)", hint: "One line per category: name then six counts. Blank spreads events by each agent's risk.", type: "area", example: "Prompt injection, 12, 18, 25, 40, 33, 51", live: true },
    { key: "rtInjection", label: "Prompt injection blocked per month", hint: "Six numbers for the Runtime tab.", example: "40, 55, 80, 120, 90, 150", live: true },
    { key: "rtOffensive", label: "Offensive content blocked per month", hint: "Six numbers.", live: true },
    { key: "poEvent", label: "One exact security event to open", hint: "What happened, which agent, which user, what was exposed or blocked.", type: "area" },
  ] },
  { id: "gateway", title: "5. AI Gateway and MCP", feeds: "AI Gateway pages and MCP inventory", qs: [
    { key: "gwServers", label: "MCP servers to show (name and URL)", hint: "One per line.", type: "area", example: "Linear MCP, https://mcp.linear.app/mcp", live: true },
    { key: "gwPaused", label: "Should one server be paused? Which?", hint: "Shows the pause and resume control.", live: true },
    { key: "gwFail", label: "Success rate for each server (%)", hint: "One lower than the rest tells a story. Used in the talk track; the product reads live traffic for the Monitor charts." },
  ] },
  { id: "value", title: "6. Value and adoption", feeds: "Value, cost, Engagement", qs: [
    { key: "vaRate", label: "Average hourly rate used for value ($)", hint: "Blank uses 15 dollars an hour.", type: "number" },
    { key: "vaGoal", label: "Annual value goal ($)", hint: "Used in the roll-up story.", type: "number" },
    { key: "vaDepts", label: "Departments and countries with their share of usage", hint: "For example Customer Support 35%, Finance 20%. USA 55%, UK 15%.", type: "area", live: true },
    { key: "vaUnused", label: "How many deployed agents should have no usage?", hint: "Feeds AI systems with no usage.", type: "number" },
  ] },
];
export const emptyStory = (): Record<string, string> => ({});
