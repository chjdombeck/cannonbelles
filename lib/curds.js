// Fresh cheese curd pre-orders (pickup only).
//
// CannonBelles controls everything from one Google Sheet in their own Google account:
//   • "Settings" tab: taking orders yes/no, order-by text, pickup options, price per pound.
//   • "Orders" tab: filled automatically, one row per order.
// A small Apps Script attached to that sheet (scripts/curds-apps-script.gs) serves the settings
// and saves orders. The website talks to it through CURDS_SCRIPT_URL (Vercel env var).
//
// Env vars (set in Vercel; never commit them):
//   CURDS_SCRIPT_URL   Apps Script web app URL (ends in /exec)
//   CURDS_TOKEN        shared secret, must match TOKEN in the Apps Script
//   RESEND_API_KEY     backup-email service key (resend.com)
//   CURDS_BACKUP_TO    owner inbox(es) for the backup copy, comma-separated
//   CURDS_BACKUP_FROM  sender, e.g. "CannonBelles Orders <orders@send.cannonbelles.com>"
//   CURDS_DEMO=1       localhost practice mode (sample settings, orders are only logged)
//   CURDS_DEMO=closed  localhost practice mode showing the "not taking orders" page

export const CURDS_PATH = "/curds";

// Practice settings for localhost (based on the client's Google Form).
export const DEMO_SETTINGS = {
  takingOrders: true,
  orderBy: "Tuesday, Jan 5 at 2pm",
  pricePerLb: 10,
  note: "Plain cheese curds, made fresh for this batch.",
  pickups: [
    { id: "p1", name: "Cheese Plant", when: "Tue, Jan 5 · 4–6pm", where: "55 Holiday Ave, Cannon Falls" },
    { id: "p2", name: "Coffee & Ice Cream Shop", when: "Wed, Jan 6 · 4–6pm", where: "402 Mill St W, Cannon Falls" },
  ],
};

const CLOSED = { takingOrders: false, orderBy: "", pricePerLb: null, note: "", pickups: [] };

export const isDemo = () => ["1", "closed"].includes(process.env.CURDS_DEMO) && !process.env.CURDS_SCRIPT_URL;

// Turns whatever the sheet returns into a safe, predictable shape.
function clean(raw) {
  if (!raw || typeof raw !== "object") return CLOSED;
  const text = (v, max = 160) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const pickups = (Array.isArray(raw.pickups) ? raw.pickups : [])
    .map((p, i) => ({ id: text(p.id, 20) || `p${i + 1}`, name: text(p.name, 80), when: text(p.when, 80), where: text(p.where, 120) }))
    .filter((p) => p.name || p.when)
    .slice(0, 4);
  const price = Number(raw.pricePerLb);
  const takingOrders = raw.takingOrders === true && pickups.length > 0;
  return {
    takingOrders,
    orderBy: text(raw.orderBy, 80),
    pricePerLb: Number.isFinite(price) && price > 0 ? price : null,
    note: text(raw.note, 200),
    pickups,
  };
}

// Current settings. Cached for 2 minutes, so the client's edits show up on the site within a couple of minutes.
export async function getCurdSettings({ fresh = false } = {}) {
  if (isDemo()) return process.env.CURDS_DEMO === "closed" ? CLOSED : DEMO_SETTINGS;
  const url = process.env.CURDS_SCRIPT_URL;
  if (!url) return CLOSED;
  try {
    const res = await fetch(`${url}?action=settings`, fresh ? { cache: "no-store" } : { next: { revalidate: 120 } });
    if (!res.ok) return CLOSED;
    return clean(await res.json());
  } catch {
    return CLOSED;
  }
}
