import React, { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@servicenow/react-components/Button";
import { ProgressBar } from "@servicenow/react-components/ProgressBar";
import { Alert } from "@servicenow/react-components/Alert";
import { createRow, getRow, listRows, val } from "../services/api";
import { DOMAINS } from "../services/catalog";

const TONE: Record<string, string> = { done: "ok", planned: "plan", blocked: "warn", attention: "warn", failed: "bad", running: "plan" };
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

// The product locks Monitor and Security tables against other apps, so the last step runs as the signed-in administrator.
// The request itself has a size limit (HTTP 413), so only a tiny loader travels through the browser; the server reads the stored script from the run record and runs it.
const loaderFor = (runId: string) => "var gr = new GlideRecord('x_snc_aictdemo_run'); if (gr.get('" + runId + "')) { GlideEvaluator.evaluateString(gr.getValue('script')); } else { gs.print('Run record not found'); }";
async function runAsAdmin(script: string, runId?: string): Promise<string> {
  if (runId) script = loaderFor(runId);
  const body = new URLSearchParams({ sysparm_ck: (window as any).g_ck, script, runscript: "Run script", sys_scope: "global", quota_managed_transaction: "on" });
  const r = await fetch("/sys.scripts.do", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body, credentials: "same-origin" });
  const t = await r.text();
  if (!r.ok) return "HTTP " + r.status;
  if (/security_admin|elevat|access denied|not authorized/i.test(t) && !/Script execution history|Evaluation/i.test(t)) return "the instance asked for an elevated role";
  return "";
}


// Govern > Policies lists the policy flows people author. A fresh instance has none, so create a few the way the product does: copy its threat-response template, set the threat, publish.
const POLICY_SCOPE = "2e8ea3e8dfae4afc86f64d0cb21fb23d", POLICY_CATEGORY = "970aab14ffa6431069bdffffffffffc1", POLICY_TEMPLATE = "714fad01ffa643105220ffffffffff84", EVALUATE_THREAT = "8fd07145ffa643105220ffffffffff87";
async function ensurePolicies(): Promise<string> {
  const hdr = () => ({ Accept: "application/json", "Content-Type": "application/json", "X-UserToken": (window as any).g_ck || "" });
  const call = async (url: string, init: any = {}) => { const r = await fetch(url, { credentials: "same-origin", headers: hdr(), ...init }); const t = await r.text(); let j: any = null; try { j = JSON.parse(t); } catch (e) { /* not json */ } return { ok: r.ok, status: r.status, j, t }; };
  const unwrap = (j: any) => j?.result?.data ?? j?.value?.data ?? j?.result ?? j;
  try {
    const tpl = await call("/api/now/table/sys_hub_flow/" + POLICY_TEMPLATE + "?sysparm_fields=sys_id");
    if (!tpl.ok) return "policies skipped: this instance has no policy template";
    const have = await call("/api/now/table/sys_hub_flow?sysparm_limit=1&sysparm_fields=sys_id&sysparm_query=" + encodeURIComponent("category=" + POLICY_CATEGORY + "^active=true"));
    if (have.ok && (have.j?.result || []).length) return "policies: already present";
    const cats = await call("/api/now/table/sn_ai_sp_threat_category?sysparm_limit=200&sysparm_fields=sys_id,name");
    const catId = (frag: string) => ((cats.j?.result || []).find((c: any) => String(c.name).toLowerCase().indexOf(frag) >= 0) || {}).sys_id;
    const defs = [
      { name: "Block prompt injection attempts", description: "Evaluates every detected prompt injection against the agent fleet and enforces the response.", threat: catId("injection") || catId("excessive"), mode: "every", count: "", window: "" },
      { name: "Contain agents with repeated excessive agency", description: "Responds when an agent oversteps its permissions more than three times in an hour.", threat: catId("excessive"), mode: "threshold", count: "3", window: "3600" },
      { name: "Stop sensitive information disclosure", description: "Evaluates every sensitive information disclosure detection and enforces the response.", threat: catId("sensitive") || catId("disclosure") || catId("excessive"), mode: "every", count: "", window: "" }
    ];
    const out: string[] = [];
    for (const d of defs) {
      if (!d.threat) { out.push(d.name + ": no threat category"); continue; }
      const cp = await call("/api/now/processflow/flow/" + POLICY_TEMPLATE + "/copy?sysparm_transaction_scope=" + POLICY_SCOPE, { method: "POST", body: JSON.stringify({ name: d.name, scope: POLICY_SCOPE }) });
      if (cp.status === 409) { out.push(d.name + ": exists"); continue; }
      const cu = unwrap(cp.j); const id = typeof cu === "string" ? cu : (cu?.id || cu?.sys_id);
      if (!cp.ok || !id) { out.push(d.name + ": copy failed (" + cp.status + ")"); continue; }
      const gf = await call("/api/now/processflow/flow/" + id); const flow = unwrap(gf.j);
      if (!gf.ok || !flow?.actionInstances) { out.push(d.name + ": read failed (" + gf.status + ")"); continue; }
      const ev = flow.actionInstances.find((a: any) => a.parentActionTypeId === EVALUATE_THREAT || a.actionTypeSysId === EVALUATE_THREAT);
      if (!ev) { out.push(d.name + ": template has no Evaluate Threat action"); continue; }
      const vals: any = { threat: d.threat, sensitivity: d.mode, count: d.count, window: d.window, agent_query: "" };
      const evNew = { ...ev, inputs: ev.inputs.map((i: any) => (i.name in vals ? { ...i, value: String(vals[i.name] ?? ""), displayValue: String(vals[i.name] ?? "") } : i)) };
      const isFollowUp = (a: any) => { try { const t = JSON.parse(a?.displayText ?? ""); return !!t && (t.type === "ticket" || t.type === "notify"); } catch (e) { return false; } };
      const draft = { ...flow, name: d.name, description: d.description, actionInstances: flow.actionInstances.filter((a: any) => !isFollowUp(a)).map((a: any) => (a === ev ? evNew : a)), annotation: "threat-response", category: POLICY_CATEGORY, active: false };
      const sv = await call("/api/now/processflow/flow", { method: "PUT", body: JSON.stringify(draft) });
      if (!sv.ok) { out.push(d.name + ": save failed (" + sv.status + ")"); continue; }
      const saved = unwrap(sv.j);
      const pub = await call("/api/now/processflow/flow/" + id + "/snapshot", { method: "POST", body: JSON.stringify({ ...draft, ...(saved && typeof saved === "object" ? saved : {}), active: true }) });
      const fe = unwrap(pub.j)?.flowError?.message;
      out.push(d.name + (pub.ok && !fe ? ": published" : ": publish failed (" + (fe || pub.status) + ")"));
    }
    return "policies: " + out.join("; ");
  } catch (e: any) { return "policies failed: " + (e?.message || e); }
}

export default function Run({ profileId, onEdit }: { profileId: string; onEdit: () => void }) {
  const [run, setRun] = useState<any>(null);
  const [step, setStep] = useState("");          // what the one-click build is doing right now
  const [pct, setPct] = useState(0);
  const [error, setError] = useState("");
  const [finishNote, setFinishNote] = useState("");
  const [showMore, setShowMore] = useState(false);
  const [resetNote, setResetNote] = useState("");
  const [copiedD, setCopiedD] = useState(false);
  const [built, setBuilt] = useState<any>(null);
  const busy = useRef(false);

  const load = useCallback(async (id?: string) => {
    const r = id ? await getRow("x_snc_aictdemo_run", id) : (await listRows("x_snc_aictdemo_run", `profile=${profileId}^ORDERBYDESCsys_created_on`, "", 1))[0];
    if (r) setRun(r);
    const b = (await listRows("x_snc_aictdemo_run", `profile=${profileId}^action=build^ORDERBYDESCsys_created_on`, "", 1))[0];
    if (b) setBuilt(b);
    return r;
  }, [profileId]);
  useEffect(() => { if (profileId) load(); }, [profileId, load]);

  const waitFor = async (id: string, from: number, to: number) => {
    for (let i = 0; i < 400; i++) {
      await sleep(2500);
      const r = await load(id);
      const s = val(r?.state);
      setPct(from + Math.round((to - from) * (Number(val(r?.progress)) / 100)));
      if (s === "done" || s === "failed") return r;
    }
    throw new Error("Timed out waiting for the build.");
  };
  const start = async (dry: boolean, action = "build") => createRow("x_snc_aictdemo_run", { profile: profileId, dry_run: dry, action });

  const preview = async () => {
    if (busy.current) return; busy.current = true; setError(""); setFinishNote(""); setStep("Checking what would be built");
    try { const r = await start(true); setRun(r); await waitFor(val(r.sys_id), 0, 100); } catch (e: any) { setError(String(e.message || e)); }
    setStep(""); busy.current = false;
  };

  // One click: build, finish the locked tables, then check every tab.
  const buildEverything = async () => {
    if (busy.current) return;
    if (!window.confirm("This adds demo data for this customer to the Super Intelligent Control Tower on this instance. Continue?")) return;
    busy.current = true; setError(""); setFinishNote("");
    try {
      setStep("Preparing the instance"); setPct(1);
      try { const pr = await start(false, "prep"); const pd = await waitFor(val(pr.sys_id), 1, 20); const ps = val(pd?.script); if (ps) { await runAsAdmin(ps, val(pd?.sys_id)); await sleep(1500); } } catch (e) { /* the build still runs; the finishing step retries the publish */ }
      setStep("Building agents, lifecycle, risk, usage and value"); setPct(2);
      const r = await start(false); setRun(r);
      const built = await waitFor(val(r.sys_id), 2, 70);
      if (val(built?.state) === "failed") throw new Error(val(built?.log).split("\n").filter((l: string) => l && l.indexOf("[") !== 0).pop() || "The build stopped with an error. Open More details.");
      // Stop early with the real reason when the agents could not be created (for example no governed agent to copy from).
      let bs: any = {}; try { bs = JSON.parse(val(built?.summary) || "{}"); } catch (e) { /* ignore */ }
      const stop = ["readiness", "inventory"].map(k => bs.domains?.[k]).find((d: any) => d && (d.status === "blocked" || d.status === "failed"));
      if (stop) { setShowMore(true); throw new Error((stop.notes || []).join(" ") || "The agents could not be created on this instance."); }
      const script = val(built?.script);
      if (script) {
        setStep("Finishing Monitor and Security"); setPct(75);
        let posted = ""; try { posted = await runAsAdmin(script, val(built?.sys_id)); } catch (e: any) { posted = "The browser could not send the finishing step: " + (e.message || e); }
        await sleep(2000);
        const after = await load(val(built.sys_id));
        const out = val(after?.script_result);
        setFinishNote(out || "");
        if (/ELEVATE:/i.test(out)) setError("The product needs a higher role for the Monitor and Security step. Open your user menu, choose Elevate role, tick security_admin, press Update, then press Build again. It repairs rather than duplicates.");
        else if (!out) setError("The finishing step for Monitor and Security did not run" + (posted ? " (" + posted + ")" : "") + ". It needs an administrator who can use Scripts - Background (in some instances you must first elevate to the security_admin role from the user menu). Elevate if needed, then press Build again. It repairs rather than duplicates.");
      }
      setStep("Checking every tab"); setPct(88);
      const v = await start(true, "verify");
      await waitFor(val(v.sys_id), 88, 100);
      setStep("Creating the example policies"); setPct(95);
      const polNote = await ensurePolicies(); setFinishNote(prev => (prev ? prev + "\n" : "") + polNote);
      setPct(100);
    } catch (e: any) { setError(String(e.message || e)); }
    setStep(""); busy.current = false;
  };

  // Start over for a new customer: removes everything this app created (its ledger plus the rows attached to those agents).
  const resetAll = async () => {
    if (busy.current) return;
    busy.current = true; setError(""); setFinishNote(""); setResetNote("");
    try {
      setStep("Checking what would be removed"); setPct(5);
      const pv = await start(true, "reset_preview"); const pr = await waitFor(val(pv.sys_id), 5, 30);
      let ps: any = {}; try { ps = JSON.parse(val(pr?.summary) || "{}"); } catch (e) { /* ignore */ }
      const info = ps.reset || {};
      if (!info.ledgerRows) { setResetNote(info.note || "Nothing to reset."); setStep(""); busy.current = false; return; }
      const typed = window.prompt(`${info.note}\n\nThis cannot be undone. Type RESET to continue.`);
      if (typed !== "RESET") { setStep(""); busy.current = false; return; }
      setStep("Removing the customer's data"); setPct(40);
      const r = await start(false, "reset"); const done = await waitFor(val(r.sys_id), 40, 70);
      const script = val(done?.script);
      if (!script) throw new Error("There was nothing to run.");
      await runAsAdmin(script, val(done?.sys_id)); await sleep(1500);
      const after = await load(val(done.sys_id));
      const rr = val(after?.script_result) || "Reset finished.";
      if (/elevate to the security_admin/i.test(rr)) setError("Reset needs a higher role. Open your user menu, choose Elevate role, tick security_admin, press Update, then press Reset again. Nothing was removed."); else setResetNote(rr);
      setPct(100);
    } catch (e: any) { setError(String(e.message || e)); }
    setStep(""); busy.current = false;
  };

  const copyDetails = async () => {
    const r = run; const b = built || run;
    const text = ["SICT Demo Builder details", "Run: " + val(r?.number) + " (" + val(r?.action) + ")", "", "LOG", val(r?.log), "", "FINISHING STEP", val(b?.script_result) || "(did not run)"].join("\n");
    try { await navigator.clipboard.writeText(text); setCopiedD(true); setTimeout(() => setCopiedD(false), 2500); } catch (e) { window.prompt("Copy this text:", text); }
  };

  let summary: any = {};
  try { summary = JSON.parse(val(run?.summary) || "{}"); } catch (e) { /* none yet */ }
  const state = val(run?.state);
  const verify = summary.domains?.verify;
  const isBuild = val(run?.action) === "build" || !val(run?.action);
  const writesOff = isBuild && String(summary.mode || "").startsWith("PLAN ONLY") && val(run?.dry_run) !== "true" && val(run?.dry_run) !== "1";

  return (
    <div>
      <h1 className="aict-h1">Build the demo</h1>
      <p className="aict-lede">Press Build. The app creates the agents and everything behind them, finishes Monitor and Security, then checks every tab. It takes a few minutes.</p>
      {!profileId && <Alert status="info" content="Fill in the customer first." />}
      <div className="aict-actions">
        <Button label="Build" variant="primary" disabled={!profileId || !!step} onClicked={buildEverything} />
        <Button label="Preview only" variant="secondary" disabled={!profileId || !!step} onClicked={preview} />
        <Button label="Edit customer" variant="tertiary" onClicked={onEdit} />
        <Button label="Reset for a new customer" variant="tertiary" disabled={!!step} onClicked={resetAll} />
      </div>
      {step && <section className="aict-card"><h2>{step}</h2><ProgressBar label="Working" value={pct / 100} /><p className="aict-note">Keep this page open.</p></section>}
      {resetNote && !step && <Alert status="positive" header="Reset" content={resetNote.split("\n").slice(0, 12).join("  ")} />}
      {error && <Alert status="critical" header="Something went wrong" content={error} />}
      {writesOff && <Alert status="warning" header="Nothing was added" content="An administrator has switched building off on this instance (system property x_snc_aictdemo.block_writes). This was a preview only." />}
      {run && !step && (
        <section className="aict-card">
          <div className="aict-row"><h2>{val(run.number) || "Run"}</h2><span className={"aict-pill " + (TONE[state] || "plan")}>{state}</span></div>
          <div className="aict-stats">
            {["people", "agents", "managed", "vendors", "frameworks"].map(k => <div key={k}><b>{summary.counts?.[k] ?? "-"}</b><span>{k}</span></div>)}
          </div>
          {verify && (
            <Alert status={verify.status === "done" ? "positive" : "warning"} header={verify.status === "done" ? "Every tab is filled in" : "A few things need attention"} content={(verify.notes || []).join("  ")} />
          )}
          {finishNote && <p className="aict-note">Monitor and Security: {finishNote.split("\n").filter(l => !/^(open|restore)/.test(l)).slice(0, 3).join(" · ")}</p>}
          <button className="aict-link" onClick={() => setShowMore(!showMore)}>{showMore ? "Hide details" : "More details"}</button>
          {"  "}<button className="aict-link" onClick={copyDetails}>{copiedD ? "Copied" : "Copy details to send"}</button>
          {showMore && (
            <table className="aict-table"><tbody>
              {DOMAINS.map(([k, label]) => { const d = summary.domains?.[k]; return (
                <tr key={k}><td>{label}</td><td><span className={"aict-pill " + (TONE[d?.status] || "idle")}>{d?.status || "waiting"}</span></td><td>{(d?.notes || []).join(" ")}</td></tr>
              ); })}
            </tbody></table>
          )}
        </section>
      )}
    </div>
  );
}
