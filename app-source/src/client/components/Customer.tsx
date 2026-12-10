import React, { useEffect, useState } from "react";
import { Input } from "@servicenow/react-components/Input";
import { Textarea } from "@servicenow/react-components/Textarea";
import { Toggle } from "@servicenow/react-components/Toggle";
import { Button } from "@servicenow/react-components/Button";
import { Alert } from "@servicenow/react-components/Alert";
import { createRow, getRow, updateRow, val } from "../services/api";
import { CONNECTORS, FRAMEWORKS, emptyConfig, parseEmployees } from "../services/catalog";

const toText = (emps: any[]) => (emps || []).map(e => [e.name, e.email, e.title || "", e.department || "", e.role || ""].join(", ")).join("\n");

export default function Customer({ profileId, onSaved }: { profileId: string; onSaved: (id: string) => void }) {
  const [cfg, setCfg] = useState<any>(emptyConfig());
  const [emps, setEmps] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!profileId) return;
    getRow("x_snc_aictdemo_profile", profileId).then(r => {
      try {
        const c = JSON.parse(val(r.config) || "{}");
        setCfg({ ...emptyConfig(), ...c });
        setEmps(toText(c.employees));
      } catch (e) { /* keep defaults */ }
    });
  }, [profileId]);

  const set = (path: string[], v: any) => setCfg((c: any) => {
    const n = JSON.parse(JSON.stringify(c)); let o = n;
    path.slice(0, -1).forEach(k => (o = o[k])); o[path[path.length - 1]] = v; return n;
  });
  const toggle = (key: string, on: boolean) => set(["connectors"], on ? [...cfg.connectors, key] : cfg.connectors.filter((k: string) => k !== key));

  const save = async () => {
    if (!cfg.company.name) { setMsg("Enter the company name."); return; }
    if (!cfg.connectors.length) { setMsg("Choose at least one connector."); return; }
    const body = { name: cfg.company.name + " demo", company: cfg.company.name, config: JSON.stringify({ ...cfg, employees: parseEmployees(emps) }) };
    const row = profileId ? await updateRow("x_snc_aictdemo_profile", profileId, body) : await createRow("x_snc_aictdemo_profile", body);
    if (row && val(row.sys_id)) onSaved(val(row.sys_id)); else setMsg("Could not save. Check that you have the x_snc_aictdemo.admin role.");
  };

  return (
    <div>
      <h1 className="aict-h1">Customer and connectors</h1>
      <p className="aict-lede">Tell us who the demo is for and which platforms they run. Agents are named for the customer, for example "Acme Microsoft Zero Trust Policy Advisor Agent".</p>
      {msg && <Alert status="warning" content={msg} />}
      <section className="aict-card">
        <h2>Company</h2>
        <div className="aict-grid">
          <Input label="Company name" value={cfg.company.name} onValueSet={e => set(["company", "name"], e.detail.payload.value)} />
          <Input label="Short name (used in agent names)" value={cfg.company.short} onValueSet={e => set(["company", "short"], e.detail.payload.value)} />
          <Input label="Industry" value={cfg.company.industry} onValueSet={e => set(["company", "industry"], e.detail.payload.value)} />
          <Input label="Email domain" value={cfg.company.domain} onValueSet={e => set(["company", "domain"], e.detail.payload.value)} />
        </div>
      </section>
      <section className="aict-card">
        <h2>Connectors</h2>
        <p className="aict-note">Pick up to five. More than five clips the Security Overview "Agent map" card.</p>
        <div className="aict-tiles">
          {CONNECTORS.map(c => (
            <div key={c.key} className={"aict-tile" + (cfg.connectors.includes(c.key) ? " on" : "")}>
              <Toggle label={c.name} checked={cfg.connectors.includes(c.key)} onCheckedSet={e => toggle(c.key, e.detail.payload.value)} />
              <span>{c.blurb}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="aict-card">
        <h2>Risk and compliance</h2>
        <p className="aict-note">Which frameworks must the demo apply to, and how risky is the estate? (Managed assets are set on the next page, with the other feature settings.)</p>
        <div className="aict-tiles">
          {FRAMEWORKS.map(f => (
            <div key={f.key} className={"aict-tile" + (cfg.frameworks.includes(f.key) ? " on" : "")}>
              <Toggle label={f.name} checked={cfg.frameworks.includes(f.key)} onCheckedSet={e => set(["frameworks"], e.detail.payload.value ? [...cfg.frameworks, f.key] : cfg.frameworks.filter((k: string) => k !== f.key))} />
            </div>
          ))}
        </div>
        <div className="aict-grid" style={{ marginTop: 14 }}>
          <Input label="Low risk (%)" type="number" value={String(Math.round(cfg.riskMix.low * 100))} onValueSet={e => set(["riskMix", "low"], Number(e.detail.payload.value) / 100)} />
          <Input label="Medium risk (%)" type="number" value={String(Math.round(cfg.riskMix.medium * 100))} onValueSet={e => set(["riskMix", "medium"], Number(e.detail.payload.value) / 100)} />
          <Input label="High risk (%)" type="number" value={String(Math.round(cfg.riskMix.high * 100))} onValueSet={e => set(["riskMix", "high"], Number(e.detail.payload.value) / 100)} />
          <Input label="Critical risk (%)" type="number" value={String(Math.round(cfg.riskMix.critical * 100))} onValueSet={e => set(["riskMix", "critical"], Number(e.detail.payload.value) / 100)} />
        </div>
        {Math.round((cfg.riskMix.low + cfg.riskMix.medium + cfg.riskMix.high + cfg.riskMix.critical) * 100) !== 100 && <Alert status="warning" content="The four risk percentages should add up to 100." />}
      </section>
      <section className="aict-card">
        <h2>People (optional)</h2>
        <p className="aict-note">One per line: name, email, title, department, role. Roles: ai_steward, risk_assessor, reviewer, asset_owner, security_analyst, executive. Anything missing is generated.</p>
        <div className="aict-ta"><Textarea label="Employees" rows={6} value={emps} onValueSet={e => setEmps(e.detail.payload.value)} /></div>
      </section>
      <section className="aict-card">
        <h2>Scale</h2>
        <div className="aict-grid">
          <Input label="Agents per connector" type="number" value={String(cfg.scale.agentsPerConnector)} onValueSet={e => set(["scale", "agentsPerConnector"], Number(e.detail.payload.value))} />
          <Input label="Hero agents (deepest data)" type="number" value={String(cfg.scale.heroAssets)} onValueSet={e => set(["scale", "heroAssets"], Number(e.detail.payload.value))} />
          <Input label="Sessions per agent" type="number" value={String(cfg.scale.sessionsPerAsset)} onValueSet={e => set(["scale", "sessionsPerAsset"], Number(e.detail.payload.value))} />
          <Input label="Days of history" type="number" value={String(cfg.scale.historyDays)} onValueSet={e => set(["scale", "historyDays"], Number(e.detail.payload.value))} />
        </div>
      </section>
      <div className="aict-actions"><Button label="Save and continue" variant="primary" onClicked={save} /></div>
    </div>
  );
}
