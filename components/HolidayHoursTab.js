"use client";

import { useEffect, useRef, useState } from "react";
import { HOLIDAY_HOURS } from "@/lib/site";

// Floating "Holiday Hours" pill (bottom-left on every page) that opens a small panel with the days.
// Rendered from app/layout.js only while HOLIDAY_HOURS is active; it hides itself after HOLIDAY_HOURS.until.
export default function HolidayHoursTab() {
  const [open, setOpen] = useState(false);
  const wrap = useRef(null);
  const btn = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === "Escape") { setOpen(false); btn.current?.focus(); } };
    const onDown = (e) => { if (wrap.current && !wrap.current.contains(e.target)) setOpen(false); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onDown); };
  }, [open]);

  return (
    <div ref={wrap} className="hh-tab">
      <div id="hh-panel" role="dialog" aria-label="Holiday hours" className={`hh-panel${open ? " is-open" : ""}`} hidden={!open}>
        <div className="hh-panel-head">
          <p className="hh-panel-title"><span aria-hidden="true">🎄</span> Holiday Hours</p>
          <button type="button" className="hh-close" onClick={() => { setOpen(false); btn.current?.focus(); }} aria-label="Close holiday hours">✕</button>
        </div>
        <ul>
          {HOLIDAY_HOURS.days.map((d) => (
            <li key={d.date}>
              <span className="hh-day">{d.label} <span className="hh-date">{d.day}</span></span>
              <span className={`hh-time${d.closed ? " is-closed" : ""}`}>{d.hours}</span>
            </li>
          ))}
        </ul>
        <p className="hh-note">Regular hours resume after Jan 3.</p>
      </div>
      <button ref={btn} type="button" className="hh-pill" aria-expanded={open} aria-controls="hh-panel" onClick={() => setOpen((v) => !v)}>
        <span aria-hidden="true">🎄</span> Holiday Hours <span className="hh-caret" aria-hidden="true">▴</span>
      </button>
    </div>
  );
}
