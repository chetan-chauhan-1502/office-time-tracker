"use client";
import { useState } from "react";
import { TrackerProvider, useTracker } from "@/lib/TrackerProvider";
import Icon, { type IconName } from "./Icon";
import TimerView from "./TimerView";
import HistoryView from "./HistoryView";
import ReportsView from "./ReportsView";
import TeamView from "./TeamView";
import SettingsView from "./SettingsView";
import EditModal from "./EditModal";
import OnlineUsers from "./OnlineUsers";
import ThemeToggle from "./ThemeToggle";

type Tab = "timer" | "history" | "reports" | "team" | "settings";
const TABS: [Tab, string, IconName][] = [
  ["timer", "Timer", "timer"], ["history", "History", "history"], ["reports", "Reports", "chart"],
  ["team", "Team", "users"], ["settings", "Settings", "gear"],
];

function Login() {
  const { state, update } = useTracker();
  const [name, setName] = useState(state.user);
  const go = () => {
    const v = name.trim();
    if (v) update((s) => { s.user = v; s.out = false; });
  };
  return (
    <div className="login">
      <h1>Office Time Tracker</h1>
      <div className="panel">
        <label className="f">
          {state.user ? "Welcome back. Confirm your name to continue." : "What should we call you?"}
          <input value={name} maxLength={40} autoFocus onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && go()} />
        </label>
        <button className="btn pri" style={{ width: "100%", justifyContent: "center" }} onClick={go}>Continue</button>
      </div>
    </div>
  );
}

function Shell() {
  const { state, loaded, update } = useTracker();
  const [tab, setTab] = useState<Tab>("timer");
  const [editKey, setEditKey] = useState<string | null>(null);

  if (!loaded) return null;
  if (!state.user || state.out) return <Login />;

  return (
    <>
      <nav className="nav">
        {TABS.map(([id, label, icon]) => (
          <button key={id} className={id === tab ? "on" : ""} onClick={() => setTab(id)}>
            <Icon name={icon} size={20} />{label}
          </button>
        ))}
        <button onClick={() => update((s) => { s.out = true; })}><Icon name="out" size={20} />Logout</button>
      </nav>
      <main className="main enter" key={tab}>
        {tab === "timer" && <TimerView onEdit={setEditKey} modalOpen={editKey !== null} />}
        {tab === "history" && <HistoryView onEdit={setEditKey} />}
        {tab === "reports" && <ReportsView />}
        {tab === "team" && <TeamView />}
        {tab === "settings" && <SettingsView />}
      </main>
      {editKey && <EditModal dayKey={editKey} onClose={() => setEditKey(null)} />}
    </>
  );
}

export default function App() {
  return (
    <TrackerProvider>
      <header className="app-topbar">
        <OnlineUsers />
        <ThemeToggle />
      </header>
      <Shell />
    </TrackerProvider>
  );
}
