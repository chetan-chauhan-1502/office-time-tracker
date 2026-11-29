"use client";
import { useEffect } from "react";
import { useTracker } from "@/lib/TrackerProvider";
import { calc, dk, endDay, etaTxt, hm, hms, status, toggleDay, tzLabel } from "@/lib/utils";
import Icon from "./Icon";

const RADIUS = 138;
const C = 2 * Math.PI * RADIUS;
const COLORS = { WORKING: "var(--g)", PAUSED: "var(--a)", DONE: "var(--p)", READY: "var(--mut)" };

export default function TimerView({ onEdit, modalOpen }: { onEdit: (k: string) => void; modalOpen: boolean }) {
  const { state, update, now } = useTracker();
  const key = dk(new Date(now));
  const r = state.days[key];
  const isEnded = !!r?.end;
  const activeRecord = isEnded ? undefined : r;
  const st = status(activeRecord);
  const goal = state.goal * 6e4;
  const c = activeRecord ? calc(activeRecord, now) : { prod: 0, brk: 0 };
  const rem = Math.max(0, goal - c.prod);
  const pct = Math.min(1, c.prod / goal);

  const toggle = () => {
    if (!isEnded) update((s) => toggleDay(s, Date.now()));
  };
  const end = () => update((s) => endDay(s, Date.now()));

  // Keyboard shortcuts: Space = start/pause, S = end day
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (modalOpen || /INPUT|SELECT|TEXTAREA/.test((ev.target as HTMLElement).tagName)) return;
      if (ev.key === " " && (ev.target as HTMLElement).tagName !== "BUTTON") { ev.preventDefault(); toggle(); }
      else if (ev.key.toLowerCase() === "s" && !ev.ctrlKey && !ev.metaKey) end();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  const label = isEnded ? "Day Ended" : st === "READY" ? "Start Day" : st === "DONE" ? "Reopen" : st === "PAUSED" ? "Resume" : "Pause";

  return (
    <>
      <h1>Office Time Tracker</h1>
      <section className="card" data-st={st}>
        <div className="ring">
          <svg viewBox="0 0 300 300">
            <defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style={{ stopColor: "var(--p)" }} /><stop offset="1" style={{ stopColor: "var(--g)" }} /></linearGradient></defs>
            <circle className="tr" cx="150" cy="150" r={RADIUS} fill="none" strokeWidth="8" />
            <circle className="arc" cx="150" cy="150" r={RADIUS} fill="none" strokeWidth="8" strokeLinecap="round"
              strokeDasharray={C} strokeDashoffset={C * (1 - pct)} />
          </svg>
          <div className="ct">
            <small style={{ color: COLORS[st] }}>{st}</small>
            <div className="clk">{hms(c.prod)}</div>
          </div>
        </div>
        <p className="mut" style={{ marginTop: 14 }}>{Math.round(pct * 100)}% of {state.goal / 60}h goal</p>
        <p className="mut" style={{ marginTop: 6 }}>
          {isEnded
            ? "Today's hours are saved in History. A new day starts fresh."
            : activeRecord
              ? `Start ${hm(activeRecord.start)} · Now ${hm(now)}`
              : "Add a start time to track today's hours"}
        </p>
        <div className="btns">
          <button className={`btn ${st === "WORKING" ? "pa" : "go"}`} onClick={toggle} disabled={isEnded}>
            <Icon name={st === "WORKING" ? "pause" : "play"} /> {label}
          </button>
          <button className="btn en" onClick={end} disabled={!activeRecord}>
            <Icon name="stop" size={16} /> End Day
          </button>
        </div>
        {!isEnded && <button className="link" onClick={() => onEdit(key)}><Icon name="edit" size={15} /> Edit times</button>}
      </section>

      <div className="stats">
        <div className="stat"><span style={{ color: "var(--g)" }}><Icon name="timer" /></span>Productive<b style={{ color: "var(--g)" }}>{hms(c.prod)}</b></div>
        <div className="stat"><span style={{ color: "var(--a)" }}><Icon name="cup" /></span>Break Time<b style={{ color: "var(--a)" }}>{hms(c.brk)}</b></div>
        <div className="stat"><span style={{ color: "var(--p)" }}><Icon name="target" /></span>Breaks<b style={{ color: "var(--p)" }}>{activeRecord ? activeRecord.breaks.length : 0}</b></div>
        <div className="stat"><span style={{ color: "var(--g)" }}><Icon name="clock" /></span>Remaining<b style={{ color: "var(--g)" }}>{rem ? hms(rem) : "Done!"}</b></div>
        <div className="stat"><span style={{ color: "var(--g)" }}><Icon name="alarm" /></span>ETA ({tzLabel(state.tz)})<b style={{ color: "var(--g)" }}>{!activeRecord ? "Start a day" : rem ? etaTxt(now + rem, state.tz) : "Done!"}</b></div>
      </div>
      <p className="keys"><kbd>Space</kbd>Start/Pause<kbd>S</kbd>End Day</p>
    </>
  );
}
