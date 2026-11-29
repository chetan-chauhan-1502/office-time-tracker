"use client";
import { useTracker } from "@/lib/TrackerProvider";
import { calc, dk, dur, fmtDate } from "@/lib/utils";

export default function ReportsView() {
  const { state, now } = useTracker();
  const g = state.goal * 6e4;

  const days = Array.from({ length: 7 }, (_, idx) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (6 - idx));
    const k = dk(d), r = state.days[k];
    return { k, l: d.toLocaleDateString("en", { weekday: "short" }), p: r ? calc(r, now).prod : 0 };
  });
  const tot = days.reduce((s, x) => s + x.p, 0);
  const hit = days.filter((x) => x.p >= g).length;
  const mx = Math.max(g, ...days.map((x) => x.p));
  const best = Math.max(...days.map((x) => x.p));
  const all = Object.values(state.days).map((r) => calc(r, now).prod);
  const allT = all.reduce((s, x) => s + x, 0);

  return (
    <>
      <h1>Reports</h1>
      <div className="kp">
        <div className="panel"><span className="mut">This week</span><b>{dur(tot)}</b></div>
        <div className="panel"><span className="mut">Daily average</span><b>{dur(tot / 7)}</b></div>
        <div className="panel"><span className="mut">Goal reached</span><b>{hit} of 7 days</b></div>
        <div className="panel"><span className="mut">Best day</span><b>{dur(best)}</b></div>
      </div>
      <div className="panel">
        <h2>Last 7 days</h2>
        <div className="bars">
          {days.map((x) => (
            <div key={x.k} className={`bar ${x.p >= g ? "hit" : ""}`} title={fmtDate(x.k)}>
              <span>{dur(x.p)}</span>
              <i style={{ height: (x.p / mx) * 110 }} />
              {x.l}
            </div>
          ))}
        </div>
      </div>
      <p className="mut" style={{ textAlign: "center" }}>All time: {dur(allT)} across {all.length} logged days</p>
    </>
  );
}
