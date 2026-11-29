"use client";
import { useState } from "react";
import { useTracker } from "@/lib/TrackerProvider";
import { calc, dk, dur, fmtDate, hm } from "@/lib/utils";

export default function HistoryView({ onEdit }: { onEdit: (k: string) => void }) {
  const { state, update, now } = useTracker();
  const [date, setDate] = useState(dk(new Date(Date.now() - 864e5)));
  const goal = state.goal * 6e4;
  const keys = Object.keys(state.days).sort().reverse();

  return (
    <>
      <h1>History</h1>
      <div className="panel">
        <div className="add" style={{ margin: "0 0 8px" }}>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Day to add" />
          <button className="btn pri" onClick={() => date && onEdit(date)}>Add day</button>
        </div>
        {keys.length === 0 && (
          <p className="mut" style={{ padding: "14px 0" }}>
            No days logged yet. Start your day on the Timer tab, or add a past day above.
          </p>
        )}
        {keys.map((k) => {
          const r = state.days[k], c = calc(r, now);
          return (
            <div className="row" key={k}>
              <div className="m">
                <b>{fmtDate(k)} · {dur(c.prod)}</b>
                <small>{hm(r.start)} – {r.end ? hm(r.end) : "running"} · {r.breaks.length} breaks ({dur(c.brk)})</small>
                <div className="mini"><i style={{ width: `${Math.min(100, (c.prod / goal) * 100)}%` }} /></div>
              </div>
              <button className="sm" onClick={() => onEdit(k)}>Edit</button>
              <button className="sm" onClick={() => update((s) => { delete s.days[k]; })}>Delete</button>
            </div>
          );
        })}
      </div>
    </>
  );
}
