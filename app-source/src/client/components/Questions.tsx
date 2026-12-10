import React, { useEffect, useState } from "react";
import { Input } from "@servicenow/react-components/Input";
import { Textarea } from "@servicenow/react-components/Textarea";
import { Button } from "@servicenow/react-components/Button";
import { Alert } from "@servicenow/react-components/Alert";
import { getRow, updateRow, val } from "../services/api";
import { GROUPS } from "../services/questions";

// Questions that decide what each tab shows. All optional. Answers are saved on the customer profile (config.story).
export default function Questions({ profileId, onNext }: { profileId: string; onNext: () => void }) {
  const [cfg, setCfg] = useState<any>(null);
  const [st, setSt] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    if (!profileId) return;
    getRow("x_snc_aictdemo_profile", profileId).then(r => { try { const c = JSON.parse(val(r.config) || "{}"); setCfg(c); setSt(c.story || {}); } catch (e) { setCfg({}); } });
  }, [profileId]);
  const set = (k: string, v: string) => { setSaved(false); setSt(s => ({ ...s, [k]: v })); };
  const save = async () => {
    if (!profileId || !cfg) { setMsg("Save the customer first (Customer and connectors), then come back."); return; }
    const row = await updateRow("x_snc_aictdemo_profile", profileId, { config: JSON.stringify({ ...cfg, story: st }) });
    if (row && val(row.sys_id)) { setSaved(true); setMsg(""); } else setMsg("Could not save. Check that you have the x_snc_aictdemo.admin role.");
  };
  const done = (g: typeof GROUPS[0]) => g.qs.filter(q => (st[q.key] || "").trim()).length;
  const all = GROUPS.reduce((t, g) => t + g.qs.length, 0), got = GROUPS.reduce((t, g) => t + done(g), 0);
  return (
    <div>
      <h1 className="aict-h">Questions for each tab</h1>
      <p className="aict-lede">Every answer here sharpens one tab. Nothing is required: the Build fills every area with sensible defaults even if you answer nothing. Answers marked LIVE change the data the Build writes; the others sharpen the talk track. {got} of {all} answered.</p>
      {msg && <Alert status="warning" content={msg} />}
      {saved && <Alert status="positive" content="Saved. These answers are stored on the customer profile." />}
      {GROUPS.map(g => (
        <section className="aict-card" key={g.id}>
          <h2>{g.title} <span style={{ fontSize: 13, fontWeight: 400 }}>({done(g)} of {g.qs.length})</span></h2>
          <p className="aict-note">Feeds: {g.feeds}</p>
          {g.qs.map(q => (
            <div key={q.key} style={{ margin: "10px 0" }}>
              {q.type === "area"
                ? <div className="aict-ta"><Textarea label={q.label} rows={3} value={st[q.key] || ""} onValueSet={e => set(q.key, e.detail.payload.value)} /></div>
                : <Input label={q.label} type={q.type === "number" ? "number" : "text"} value={st[q.key] || ""} onValueSet={e => set(q.key, e.detail.payload.value)} />}
              <div className="aict-note">{q.live ? <b>LIVE </b> : null}{q.hint}{q.example ? " Example: " + q.example : ""}</div>
            </div>
          ))}
        </section>
      ))}
      <div className="aict-actions"><Button label="Save answers" variant="primary" onClicked={save} /><Button label="Continue to features" variant="secondary" onClicked={onNext} /></div>
    </div>
  );
}
