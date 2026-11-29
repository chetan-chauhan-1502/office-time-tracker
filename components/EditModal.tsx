"use client";
import { useEffect, useState } from "react";
import { useTracker } from "@/lib/TrackerProvider";
import type { DayRecord } from "@/lib/types";
import { calc, dk, fmtDate, fromHM, hm24, hms, nextTimeAfter } from "@/lib/utils";
import TimeInput from "./TimeInput";

const HALF_HOUR = 18e5;

function normalizeTimes(record: DayRecord, dayKey: string): DayRecord {
  const normalized = structuredClone(record);
  normalized.start = fromHM(dayKey, hm24(normalized.start));
  if (normalized.end !== null) {
    normalized.end = nextTimeAfter(fromHM(dayKey, hm24(normalized.end)), normalized.start);
  }
  normalized.breaks = normalized.breaks.map((item) => {
    const s = nextTimeAfter(fromHM(dayKey, hm24(item.s)), normalized.start);
    const e = item.e === null ? null : nextTimeAfter(fromHM(dayKey, hm24(item.e)), s);
    return { s, e };
  });
  return normalized;
}

export default function EditModal({ dayKey, onClose }: { dayKey: string; onClose: () => void }) {
  const { state, update, now } = useTracker();
  const isToday = dayKey === dk(new Date());
  const [draft, setDraft] = useState<DayRecord>(() => {
    const r = state.days[dayKey];
    if (r) return structuredClone(r);
    if (isToday) return { start: Date.now(), end: null, breaks: [] };
    return { start: fromHM(dayKey, "09:00"), end: fromHM(dayKey, "17:00"), breaks: [] };
  });
  const [err, setErr] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const set = (fn: (d: DayRecord) => void) =>
    setDraft((p) => { const n = structuredClone(p); fn(n); return n; });
  const totals = calc(normalizeTimes(draft, dayKey), now);

  const addBreak = () =>
    set((d) => {
      const normalized = normalizeTimes(d, dayKey);
      const currentTime = nextTimeAfter(Date.now(), normalized.start);
      const dayEnd = normalized.end ?? currentTime;
      const s = Math.max(normalized.start, Math.min(normalized.start + 4 * 36e5, dayEnd - HALF_HOUR));
      d.start = normalized.start;
      d.end = normalized.end;
      d.breaks = [...normalized.breaks, { s, e: s + HALF_HOUR }];
    });

  const save = () => {
    const d = normalizeTimes(draft, dayKey);
    if (d.end !== null && d.end <= d.start) return setErr("End time must be after start time.");
    if (d.end === null && !isToday) return setErr("Past days need an end time.");
    for (const b of d.breaks) {
      if (b.s < d.start || (d.end !== null && b.s > d.end)) return setErr("Breaks must fall between start and end.");
      if (b.e !== null && b.e <= b.s) return setErr("Each break must end after it starts.");
      if (b.e === null && d.end !== null) return setErr("Set an end time for every break.");
    }
    d.breaks.sort((a, b) => a.s - b.s);
    update((s) => { s.days[dayKey] = d; });
    onClose();
  };

  return (
    <div className="modal" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet" role="dialog" aria-label="Edit times">
        <h2 style={{ margin: 0 }}>Edit times · {fmtDate(dayKey)}</h2>
        <p className="mut">Work {hms(totals.prod)} · Breaks {hms(totals.brk)}</p>
        <div className="two">
          <TimeInput label="Start" dateKey={dayKey} value={draft.start}
            onChange={(value) => value !== null && set((d) => { d.start = value; })} />
          <TimeInput label="End" dateKey={dayKey} value={draft.end} allowEmpty
            onChange={(value) => set((d) => { d.end = value; })} />
        </div>
        <h3>Breaks</h3>
        {draft.breaks.length === 0 && <p className="mut">No breaks yet.</p>}
        {draft.breaks.map((b, i) => (
          <div className="brow" key={i}>
            <TimeInput label="Break start" dateKey={dayKey} value={b.s}
              onChange={(value) => value !== null && set((d) => { d.breaks[i].s = value; })} />
            <TimeInput label="Break end" dateKey={dayKey} value={b.e} allowEmpty
              onChange={(value) => set((d) => { d.breaks[i].e = value; })} />
            <button aria-label="Remove break" onClick={() => set((d) => { d.breaks.splice(i, 1); })}>✕</button>
          </div>
        ))}
        <button className="link" style={{ justifySelf: "start" }} onClick={addBreak}>+ Add break</button>
        <div className="err">{err}</div>
        <div className="btns2">
          <button className="btn pri" onClick={save}>Save changes</button>
          <button className="btn" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}
