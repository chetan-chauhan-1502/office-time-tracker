import type { DayRecord, State, Status } from "./types";

export const KEY = "office-time-v1";
export const DEFAULT_STATE: State = { goal: 480, tz: "Asia/Kolkata", user: "", out: false, days: {}, team: [] };

export const TIMEZONES: [string, string][] = [
  ["Asia/Kolkata", "India (IST)"], ["UTC", "UTC"], ["Asia/Dubai", "Dubai"], ["Asia/Singapore", "Singapore"],
  ["Europe/London", "London"], ["America/New_York", "New York"], ["America/Los_Angeles", "Los Angeles"], ["Australia/Sydney", "Sydney"],
];

export const pad = (n: number) => String(n).padStart(2, "0");
export const dk = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromHM = (k: string, t: string) => new Date(`${k}T${t}:00`).getTime();
export const hm24 = (ms: number) => {
  const d = new Date(ms);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
export const nextTimeAfter = (ms: number, reference: number) => {
  if (ms >= reference) return ms;
  const date = new Date(ms);
  const ref = new Date(reference);
  date.setFullYear(ref.getFullYear(), ref.getMonth(), ref.getDate());
  if (date.getTime() < reference) date.setDate(date.getDate() + 1);
  return date.getTime();
};
export const hm = (ms: number) => {
  const d = new Date(ms);
  return `${d.getHours() % 12 || 12}:${pad(d.getMinutes())} ${d.getHours() < 12 ? "AM" : "PM"}`;
};
export const hms = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map(pad).join(":");
};
export const dur = (ms: number) => { const m = Math.round(ms / 6e4); return `${Math.floor(m / 60)}h ${pad(m % 60)}m`; };
export const fmtDate = (k: string) =>
  new Date(k + "T00:00:00").toLocaleDateString("en", { weekday: "short", day: "numeric", month: "short" });

export const calc = (r: DayRecord, n: number) => {
  const end = nextTimeAfter(r.end ?? n, r.start);
  const breaks = r.breaks
    .map((item) => ({
      s: Math.max(r.start, item.s),
      e: Math.min(end, item.e === null ? end : nextTimeAfter(item.e, item.s)),
    }))
    .filter((item) => item.e > item.s)
    .sort((a, b) => a.s - b.s);
  let brk = 0;
  let rangeStart: number | null = null;
  let rangeEnd = 0;
  for (const item of breaks) {
    if (rangeStart === null) {
      rangeStart = item.s;
      rangeEnd = item.e;
    } else if (item.s <= rangeEnd) {
      rangeEnd = Math.max(rangeEnd, item.e);
    } else {
      brk += rangeEnd - rangeStart;
      rangeStart = item.s;
      rangeEnd = item.e;
    }
  }
  if (rangeStart !== null) brk += rangeEnd - rangeStart;
  return { prod: Math.max(0, end - r.start - brk), brk };
};

export const status = (r?: DayRecord): Status =>
  !r ? "READY" : r.end ? "DONE" : r.breaks.some((x) => !x.e) ? "PAUSED" : "WORKING";

export const tzLabel = (tz: string) =>
  tz === "Asia/Kolkata"
    ? "IST"
    : new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "short" })
        .formatToParts(new Date())
        .find((p) => p.type === "timeZoneName")?.value ?? tz;

export const etaTxt = (ms: number, tz: string) =>
  new Date(ms).toLocaleTimeString("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit" });

/* Mutating helpers: call inside update(draft => ...) */
export function toggleDay(s: State, n: number) {
  const k = dk(new Date(n)), r = s.days[k];
  if (!r) s.days[k] = { start: n, end: null, breaks: [] };
  else if (r.end) {
    const previousEnd = nextTimeAfter(r.end, r.start);
    const resumedAt = n >= previousEnd ? n : nextTimeAfter(n, previousEnd);
    r.breaks.push({ s: previousEnd, e: resumedAt });
    r.end = null;
  }
  else {
    const currentTime = nextTimeAfter(n, r.start);
    const o = r.breaks.find((x) => !x.e);
    if (o) o.e = currentTime >= o.s ? currentTime : nextTimeAfter(currentTime, o.s);
    else r.breaks.push({ s: currentTime, e: null });
  }
}
export function endDay(s: State, n: number) {
  const r = s.days[dk(new Date(n))];
  if (!r || r.end) return;
  const end = nextTimeAfter(n, r.start);
  const o = r.breaks.find((x) => !x.e);
  if (o) o.e = end >= o.s ? end : nextTimeAfter(end, o.s);
  r.end = end;
}
