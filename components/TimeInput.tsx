"use client";

import { fromHM, pad } from "@/lib/utils";

type TimeInputProps = {
  label: string;
  dateKey: string;
  value: number | null;
  onChange: (value: number | null) => void;
  allowEmpty?: boolean;
};

export default function TimeInput({ label, dateKey, value, onChange, allowEmpty = false }: TimeInputProps) {
  const date = new Date(value ?? fromHM(dateKey, "09:00"));
  const hour12 = date.getHours() % 12 || 12;
  const minute = date.getMinutes();
  const period = date.getHours() < 12 ? "AM" : "PM";

  const changeTime = (hour: number, minutes: number, meridiem: string) => {
    const hour24 = (hour % 12) + (meridiem === "PM" ? 12 : 0);
    onChange(fromHM(dateKey, `${pad(hour24)}:${pad(minutes)}`));
  };

  return (
    <div className="time-input">
      <div className="time-heading">
        <span className="time-label">{label}</span>
        {allowEmpty && (
          <label className="time-empty">
            <input type="checkbox" checked={value !== null} onChange={(event) => {
              onChange(event.target.checked ? fromHM(dateKey, "17:00") : null);
            }} />
            Set end time
          </label>
        )}
      </div>
      {value !== null && (
        <div className="time-parts">
          <select aria-label={`${label} hour`} value={hour12} onChange={(event) =>
            changeTime(Number(event.target.value), minute, period)
          }>
            {Array.from({ length: 12 }, (_, index) => index + 1).map((hour) =>
              <option key={hour} value={hour}>{hour}</option>
            )}
          </select>
          <span>:</span>
          <select aria-label={`${label} minute`} value={minute} onChange={(event) =>
            changeTime(hour12, Number(event.target.value), period)
          }>
            {Array.from({ length: 60 }, (_, min) => min).map((min) =>
              <option key={min} value={min}>{pad(min)}</option>
            )}
          </select>
          <select aria-label={`${label} AM or PM`} value={period} onChange={(event) =>
            changeTime(hour12, minute, event.target.value)
          }>
            <option value="AM">AM</option>
            <option value="PM">PM</option>
          </select>
        </div>
      )}
    </div>
  );
}
