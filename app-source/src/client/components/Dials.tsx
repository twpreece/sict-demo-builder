import React, { useEffect, useState } from "react";
import { Input } from "@servicenow/react-components/Input";
import { Button } from "@servicenow/react-components/Button";
import { getRow, updateRow, val } from "../services/api";
import { DIAL_AREAS, PRESETS, defaultDials } from "../services/catalog";

export default function Dials({ profileId, onNext }: { profileId: string; onNext: () => void }) {
  const [cfg, setCfg] = useState<any>(null);
  const [dials, setDials] = useState<Record<string, number>>(defaultDials());
  const [area, setArea] = useState(DIAL_AREAS[0].key);
  const [saved, setSaved] = useState("");

  useEffect(() => {
    if (!profileId) return;
    getRow("x_snc_aictdemo_profile", profileId).then(r => {
      const c = JSON.parse(val(r.config) || "{}");
      setCfg(c);
      // older profiles stored managedPct at the top level
      setDials({ ...defaultDials(), ...(c.managedPct !== undefined ? { managedPct: c.managedPct } : {}), ...(c.dials || {}) });
    });
  }, [profileId]);

  const preset = (p: any) => setDials({ ...defaultDials(), ...p.dials });
  const save = async (go: boolean) => {
    if (!cfg) return;
    await updateRow("x_snc_aictdemo_profile", profileId, { config: JSON.stringify({ ...cfg, dials, managedPct: dials.managedPct }) });
    setSaved("Saved"); if (go) onNext();
  };
  const cur = DIAL_AREAS.find(a => a.key === area)!;

  return (
    <div>
      <h1 className="aict-h1">Customize each feature</h1>
      <p className="aict-lede">Start from a preset, then adjust any setting. Each one controls specific widgets in the Super Intelligent Control Tower, and the data is built to match.</p>
      {!profileId && <p className="aict-note">Save the customer first.</p>}
      <div className="aict-presets">
        {PRESETS.map(p => <button key={p.key} className="aict-preset" onClick={() => preset(p)}><b>{p.name}</b><span>{p.blurb}</span></button>)}
      </div>
      <div className="aict-seg">
        {DIAL_AREAS.map(a => <button key={a.key} className={area === a.key ? "on" : ""} onClick={() => setArea(a.key)}>{a.title}</button>)}
      </div>
      <section className="aict-card">
        <h2>{cur.title}</h2>
        <p className="aict-note">Controls: {cur.blurb}</p>
        <div className="aict-grid">
          {cur.dials.map(d => (
            <div key={d.key}>
              <Input label={`${d.label} (${d.unit})`} type="number" value={String(dials[d.key])} onValueSet={e => setDials({ ...dials, [d.key]: Math.max(d.min, Math.min(d.max, Number(e.detail.payload.value))) })} />
              <div className="aict-help">{d.help}</div>
            </div>
          ))}
        </div>
      </section>
      <div className="aict-actions">
        <Button label="Save" variant="secondary" disabled={!profileId} onClicked={() => save(false)} />
        <Button label="Save and continue" variant="primary" disabled={!profileId} onClicked={() => save(true)} />
        {saved && <span className="aict-note">{saved}</span>}
      </div>
    </div>
  );
}
