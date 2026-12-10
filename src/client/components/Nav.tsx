import React from "react";
import { LOGO_WHITE } from "../services/logo";

const ITEMS = [
  ["customer", "Customer and connectors"],
  ["questions", "Questions for each tab"],
  ["dials", "Customize each feature"],
  ["run", "Build"],
  ["report", "Build report"],
  ["story", "Demo story"],
];

export default function Nav({ view, onGo }: { view: string; onGo: (v: string) => void }) {
  return (
    <aside className="aict-nav">
      <div className="aict-logo" role="img" aria-label="ServiceNow" style={{ ["--logo" as any]: `url(${LOGO_WHITE})` }} />
      <div className="aict-nav-title">Demo Builder</div>
      {ITEMS.map(([k, label]) => (
        <button key={k} className={"aict-nav-item" + (view === k ? " active" : "")} onClick={() => onGo(k)}>{label}</button>
      ))}
      <div className="aict-nav-foot">Builds customer-specific demo data for the Super Intelligent Control Tower. Fill in the customer, then press Build.</div>
    </aside>
  );
}
