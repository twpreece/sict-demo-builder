import React, { useState } from "react";
import { Button } from "@servicenow/react-components/Button";
import { Alert } from "@servicenow/react-components/Alert";
import { buildReport, reportHtml, Report as R, SURFACES, TABLE_SURFACES } from "../services/report";

// Build report: what the Build created, which assets are the most data rich, and the instance-wide data. Read only.
export default function Report({ profileId }: { profileId: string }) {
  const [r, setR] = useState<R | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const make = async () => {
    if (busy) return; setBusy(true); setError(""); setR(null);
    try { const x = await buildReport(profileId); if (!x.agents.length) throw new Error("Nothing built yet for this customer. Press Build first."); setR(x); }
    catch (e: any) { setError(String(e.message || e)); }
    setBusy(false);
  };
  const dl = () => { if (!r) return; const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([reportHtml(r, window.location.origin)], { type: "text/html" })); a.download = `${r.company.replace(/[^A-Za-z0-9]+/g, "-")}-SICT-Build-Report.html`; a.click(); };
  return (
    <div>
      <h1 className="aict-h">Build report</h1>
      <p className="aict-lede">Shows which assets the Build created, which of them carry the most data so you know which to open first, and the instance-wide data the Build added beyond the assets (compliance catalog, people, value and security rows). It only reads.</p>
      <div className="aict-actions">
        <Button label={busy ? "Reading the build..." : "Create the report"} variant="primary" disabled={busy} onClicked={make} />
        {r && <Button label="Download report" variant="secondary" onClicked={dl} />}
      </div>
      {error && <Alert status="critical" header="Could not create the report" content={error} />}
      {r && (<>
        <div className="aict-card"><h2>Best agents to demo</h2>{r.best.map(b => <p key={b.title}><b>{b.title}:</b> {b.agent}<br />{b.why}</p>)}</div>
        <div className="aict-card"><h2>Assets created ({r.agents.length}), richest first</h2>
          <p>{r.totalLedger.toLocaleString()} records tracked: {(r.totalLedger - r.sharedTotal).toLocaleString()} belong to these assets and {r.sharedTotal.toLocaleString()} are instance-wide.</p>
          <table className="aict-table aict-rep"><thead><tr><th>#</th><th>Agent</th><th>Provider</th><th>Records</th><th>Areas</th><th>Sessions</th><th>Controls</th><th>Hours</th><th>Richness</th></tr></thead>
            <tbody>{r.agents.map((x, i) => <tr key={x.agent.CI}><td>{i + 1}</td><td>{x.url ? <a href={x.url} target="_blank" rel="noreferrer">{x.agent.name}</a> : x.agent.name}</td><td>{x.agent.vendor}</td><td>{x.rows}</td><td>{Object.keys(x.byDomain).length}</td><td>{x.agent.sessions}</td><td>{x.agent.controls}</td><td>{x.agent.hours.toFixed(0)}</td><td>{x.score}</td></tr>)}</tbody></table></div>
        <div className="aict-card"><h2>Instance-wide data</h2>
          <table className="aict-table aict-rep"><thead><tr><th>Area</th><th>Table</th><th>Records</th><th>Where it shows up</th></tr></thead>
            <tbody>{r.shared.map(x => <tr key={x.table}><td>{x.domain}</td><td>{x.table}</td><td>{x.n}</td><td>{TABLE_SURFACES[x.table] || SURFACES[x.domain] || ""}</td></tr>)}</tbody></table></div>
        <div className="aict-card"><h2>This build against the whole instance</h2>
          <table className="aict-table aict-rep"><thead><tr><th>Data</th><th>On the instance</th><th>Created by this app</th></tr></thead>
            <tbody>{r.instance.map(x => <tr key={x.label}><td>{x.label}</td><td>{x.total.toLocaleString()}</td><td>{x.built.toLocaleString()}</td></tr>)}</tbody></table></div>
      </>)}
    </div>
  );
}
