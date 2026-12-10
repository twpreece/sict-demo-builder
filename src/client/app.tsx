import React, { useCallback, useEffect, useState } from "react";
import Nav from "./components/Nav";
import Customer from "./components/Customer";
import Run from "./components/Run";
import Dials from "./components/Dials";
import Story from "./components/Story";
import Report from "./components/Report";
import Questions from "./components/Questions";
import { listRows, val } from "./services/api";

const params = () => new URLSearchParams(window.location.search);

export default function App() {
  const [view, setView] = useState(params().get("view") || "customer");
  const [profileId, setProfileId] = useState(params().get("profile") || "");

  const go = useCallback((v: string, pid?: string) => {
    const p = params();
    p.set("view", v);
    if (pid !== undefined) p.set("profile", pid);
    window.history.pushState({}, "", `${window.location.pathname}?${p.toString()}`);
    setView(v);
    if (pid !== undefined) setProfileId(pid);
  }, []);

  useEffect(() => {
    if (profileId) return;
    listRows("x_snc_aictdemo_profile", "ORDERBYDESCsys_updated_on", "sys_id", 1).then(r => r[0] && setProfileId(val(r[0].sys_id)));
  }, [profileId]);

  return (
    <div className="aict-shell">
      <Nav view={view} onGo={go} />
      <main className="aict-main">
        <div className="aict-crumb">Super Intelligent Control Tower <span>/</span> Demo Builder</div>
        {view === "customer" ? <Customer profileId={profileId} onSaved={id => go("dials", id)} /> : view === "questions" ? <Questions profileId={profileId} onNext={() => go("dials")} /> : view === "report" ? <Report profileId={profileId} /> : view === "story" ? <Story profileId={profileId} /> : view === "dials" ? <Dials profileId={profileId} onNext={() => go("run")} /> : <Run profileId={profileId} onEdit={() => go("customer")} />}
        <footer className="aict-footer">&copy; 2026 ServiceNow, Inc. All rights reserved.</footer>
      </main>
    </div>
  );
}
