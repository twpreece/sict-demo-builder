import React, { useState } from "react";
import { Button } from "@servicenow/react-components/Button";
import { Alert } from "@servicenow/react-components/Alert";
import { gatherStory, buildTalkTrack } from "../services/story";

// Demo story: a talk track written from the data the Build created. Read only: it never writes to the instance.
export default function Story({ profileId }: { profileId: string }) {
  const [html, setHtml] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const make = async () => {
    if (busy) return;
    setBusy(true); setError(""); setHtml("");
    try {
      const d = await gatherStory(profileId);
      if (!d.agents.length) throw new Error("Nothing built yet for this customer. Press Build first, then come back.");
      setName(d.company.replace(/[^A-Za-z0-9]+/g, "-")); setHtml(buildTalkTrack(d));
    } catch (e: any) { setError(String(e.message || e)); }
    setBusy(false);
  };
  const download = () => {
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([html], { type: "text/html" })); a.download = `${name || "Customer"}-AI-Control-Tower-Demo-Talk-Track.html`; a.click();
  };

  const pdf = () => {
    const w = window.open("", "_blank"); if (!w) { setError("Allow pop-ups for this page, then press Download PDF again."); return; }
    w.document.open(); w.document.write(html); w.document.close(); w.focus(); setTimeout(() => w.print(), 600);   // choose "Save as PDF" in the print window
  };

  return (
    <div>
      <h1 className="aict-h">Demo story</h1>
      <p className="aict-lede">Turns the data the Build created into a demo talk track, in the same order you demo: set expectations, home and AI search, inventory, one agent tab by tab, roll-up, close and hard questions. It uses this customer's real numbers from the build.</p>
      <div className="aict-actions">
        <Button label={busy ? "Writing the talk track..." : "Create the talk track"} variant="primary" disabled={busy} onClicked={make} />
        {html && <Button label="Download HTML" variant="secondary" onClicked={download} />}
        {html && <Button label="Download PDF" variant="secondary" onClicked={pdf} />}
      </div>
      {error && <Alert status="critical" header="Could not write the talk track" content={error} />}
      {html && <div className="aict-card"><h2>Preview</h2><iframe title="Talk track preview" srcDoc={html} style={{ width: "100%", height: 640, border: "1px solid #d9e0e3", borderRadius: 8 }} /></div>}
    </div>
  );
}
