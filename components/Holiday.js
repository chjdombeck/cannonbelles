import Link from "next/link";
import { HOLIDAY } from "@/lib/site";
import { HolidayBar } from "@/components/HolidayHours";

// Thin announcement strip shown above the header on every page while HOLIDAY.enabled is true.
export function PromoBar() {
  return <HolidayBar fallback={<GiftBar />} />;
}

function GiftBar() {
  if (!HOLIDAY.enabled) return null;
  return (
    <Link href={HOLIDAY.href} className="promo-bar">
      <span aria-hidden="true">🎁</span>
      <span className="promo-full">{HOLIDAY.bar}</span>
      <span className="promo-short">{HOLIDAY.barShort}</span>
      <span className="promo-sep" aria-hidden="true">·</span>
      <span className="promo-cta">{HOLIDAY.barCta} →</span>
    </Link>
  );
}

// 🎁 header button. Icon-only on phones/tablets; full label from `labelFrom` ("lg" or "xl"); "never" = always icon-only.
export function GiftButton({ labelFrom = "lg", onClick, className = "" }) {
  if (!HOLIDAY.enabled) return null;
  return (
    <Link href={HOLIDAY.href} className={`gift-btn gift-btn-${labelFrom} ${className}`} aria-label={HOLIDAY.button} onClick={onClick}>
      <span aria-hidden="true">🎁</span>
      <span className="gift-btn-label">{HOLIDAY.button}</span>
    </Link>
  );
}

// First item in the phone menu.
export function GiftMenuLink({ onClick }) {
  if (!HOLIDAY.enabled) return null;
  return (
    <Link href={HOLIDAY.href} className="block text-sm font-semibold gift-menu-link" onClick={onClick}>
      🎁 {HOLIDAY.button}
    </Link>
  );
}
