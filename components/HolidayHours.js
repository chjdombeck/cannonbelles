import Link from "next/link";
import Until from "@/components/Until";
import { HOLIDAY_HOURS } from "@/lib/site";

// Holiday hours (from HOLIDAY_HOURS in lib/site.js). Everything here disappears on its own once
// HOLIDAY_HOURS.until passes: at build time if the date is already gone, otherwise in the visitor's browser.
export const holidayHoursActive = () => Date.now() < Date.parse(HOLIDAY_HOURS.until);

// Top-banner version (replaces the gift-box line while active).
export function HolidayBar({ fallback = null }) {
  if (!holidayHoursActive()) return fallback;
  return (
    <Until until={HOLIDAY_HOURS.until} after={fallback}>
      <Link href="/#holiday-hours" className="promo-bar promo-bar-hours">
        <span aria-hidden="true">🎄</span>
        <span className="promo-full">{HOLIDAY_HOURS.bar}</span>
        <span className="promo-short">{HOLIDAY_HOURS.barShort}</span>
        <span className="promo-sep" aria-hidden="true">·</span>
        <span className="promo-cta">See all →</span>
      </Link>
    </Until>
  );
}

// Box shown above the regular weekly hours. `dark` for the charcoal sections (Home, Menu).
export function HolidayHoursBox({ dark = false, id, span = false }) {
  if (!holidayHoursActive()) return null;
  return (
    <Until until={HOLIDAY_HOURS.until}>
      <div id={id} className={`holiday-hours${dark ? " holiday-hours-dark" : ""}${span ? " holiday-hours-span" : ""}`}>
        <p className="holiday-hours-title"><span aria-hidden="true">🎄</span> Holiday Hours</p>
        <ul>
          {HOLIDAY_HOURS.days.map((d) => (
            <li key={d.date}>
              <span className="holiday-hours-day">{d.label} <span className="holiday-hours-date">{d.day}</span></span>
              <span className={`holiday-hours-time${d.closed ? " is-closed" : ""}`}>{d.hours}</span>
            </li>
          ))}
        </ul>
      </div>
    </Until>
  );
}
