"use client";
import { useState } from "react";
import { useTracker } from "@/lib/TrackerProvider";

export default function TeamView() {
  const { state, update } = useTracker();
  const [name, setName] = useState("");
  const g = state.goal;

  const add = () => {
    const v = name.trim();
    if (!v) return;
    update((s) => { s.team.push({ id: Date.now().toString(36), name: v, h: 0 }); });
    setName("");
  };

  return (
    <>
      <h1>Team</h1>
      <div className="panel">
        {state.team.length === 0 && (
          <p className="mut">No teammates yet. Add one to track their hours against the daily goal.</p>
        )}
        {state.team.map((m) => (
          <div className="row" key={m.id}>
            <div className="m">
              <b>{m.name}</b>
              <div className="mini"><i style={{ width: `${Math.min(100, ((m.h * 60) / g) * 100)}%` }} /></div>
            </div>
            <input className="hrs" type="number" min={0} max={24} step={0.25} defaultValue={m.h} aria-label="Hours today"
              onBlur={(e) => {
                const h = Math.max(0, parseFloat(e.target.value) || 0);
                update((s) => { const t = s.team.find((x) => x.id === m.id); if (t) t.h = h; });
              }} />
            <span className="mut">h</span>
            <button className="sm" onClick={() => update((s) => { s.team = s.team.filter((x) => x.id !== m.id); })}>Remove</button>
          </div>
        ))}
        <div className="add">
          <input placeholder="Teammate name" maxLength={40} value={name}
            onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} />
          <button className="btn pri" onClick={add}>Add</button>
        </div>
      </div>
      <p className="mut" style={{ textAlign: "center" }}>Team hours are entered by hand and stored on this device only.</p>
    </>
  );
}
