import Until from "@/components/Until";
import HolidayHoursTab from "@/components/HolidayHoursTab";
import { HOLIDAY_HOURS } from "@/lib/site";

// Holiday hours (from HOLIDAY_HOURS in lib/site.js). Everything here disappears on its own once
// HOLIDAY_HOURS.until passes: at build time if the date is already gone, otherwise in the visitor's browser.
export const holidayHoursActive = () => Date.now() < Date.parse(HOLIDAY_HOURS.until);

// Floating tab on every page (bottom-left), see components/HolidayHoursTab.js.
export function HolidayHoursFloating() {
  if (!holidayHoursActive()) return null;
  return (
    <Until until={HOLIDAY_HOURS.until}>
      <HolidayHoursTab />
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
