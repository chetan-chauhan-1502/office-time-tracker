"use client";
import { useState } from "react";
import { useTracker } from "@/lib/TrackerProvider";
import { DEFAULT_STATE, TIMEZONES } from "@/lib/utils";

export default function SettingsView() {
  const { state, update, reset } = useTracker();
  const [wipe, setWipe] = useState(false);

  return (
    <>
      <h1>Settings</h1>
      <div className="panel">
        <label className="f">Your name
          <input key={state.user} defaultValue={state.user} maxLength={40}
            onBlur={(e) => { const v = e.target.value.trim(); if (v) update((s) => { s.user = v; }); }} />
        </label>
        <label className="f">Daily goal (hours)
          <input key={state.goal} type="number" min={1} max={24} step={0.25} defaultValue={state.goal / 60}
            onBlur={(e) => {
              const m = Math.max(15, Math.round(parseFloat(e.target.value || "8") * 60));
              update((s) => { s.goal = m; });
            }} />
        </label>
        <label className="f">ETA time zone
          <select value={state.tz} onChange={(e) => update((s) => { s.tz = e.target.value; })}>
            {TIMEZONES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
      </div>
      <div className="panel">
        <h2>Data</h2>
        <p className="mut" style={{ marginBottom: 12 }}>All data is stored in this browser only.</p>
        <button className="btn en" onClick={() => {
          if (wipe) { reset({ ...DEFAULT_STATE, user: state.user }); setWipe(false); } else setWipe(true);
        }}>
          {wipe ? "Click again to delete everything" : "Delete all data"}
        </button>
      </div>
    </>
  );
}
