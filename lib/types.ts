export type Break = { s: number; e: number | null };
export type DayRecord = { start: number; end: number | null; breaks: Break[] };
export type TeamMember = { id: string; name: string; h: number };
export type State = {
  goal: number; // minutes
  tz: string;
  user: string;
  out: boolean;
  days: Record<string, DayRecord>;
  team: TeamMember[];
};
export type Status = "READY" | "DONE" | "PAUSED" | "WORKING";
