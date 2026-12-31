import { NextResponse } from "next/server";
import { getCurdSettings, isDemo } from "@/lib/curds";
import { BUSINESS } from "@/lib/site";

// Receives a fresh curd order from /curds and saves it:
//   1. Google Sheet (via the CannonBelles Apps Script): Orders tab + emails to the customer and the shop.
//   2. Optional backup email (via Resend), sent separately so an order is never lost. Turned OFF until
//      RESEND_API_KEY and CURDS_BACKUP_TO are set in Vercel.
// The customer sees "Thanks" if at least one copy saved. If the sheet failed, the backup email says so.

const MAX_LB = 50;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const fail = (status, error) => NextResponse.json({ ok: false, error }, { status });

function readOrder(body, settings) {
  const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const order = {
    name: str(body.name, 80),
    email: str(body.email, 120).toLowerCase(),
    phone: str(body.phone, 30),
    pickupId: str(body.pickupId, 20),
    pounds: Number.parseInt(body.pounds, 10),
  };
  const errors = {};
  if (!order.name) errors.name = "Please add your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(order.email)) errors.email = "Please add a valid email so we can confirm your order.";
  if (order.phone && order.phone.replace(/\D/g, "").length < 7) errors.phone = "That phone number looks too short.";
  const pickup = settings.pickups.find((p) => p.id === order.pickupId);
  if (!pickup) errors.pickupId = "Please choose a pickup time.";
  if (!Number.isInteger(order.pounds) || order.pounds < 1 || order.pounds > MAX_LB) errors.pounds = `Please choose 1 to ${MAX_LB} pounds.`;
  return { order: { ...order, pickup }, errors };
}

async function saveToSheet(order, settings) {
  if (isDemo()) {
    if (order.name.includes("#failsheet") || order.name.includes("#failall")) throw new Error("demo: sheet failure");
    console.log("[curds demo] would save to sheet:", order);
    return;
  }
  const url = process.env.CURDS_SCRIPT_URL;
  if (!url) throw new Error("CURDS_SCRIPT_URL not set");
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      token: process.env.CURDS_TOKEN || "",
      name: order.name, email: order.email, phone: order.phone,
      pickupId: order.pickup.id, pickup: `${order.pickup.name} · ${order.pickup.when}`,
      pounds: order.pounds, total: settings.pricePerLb ? order.pounds * settings.pricePerLb : "",
      batch: settings.orderBy,
    }),
    cache: "no-store",
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.ok) throw new Error(data?.error || `sheet HTTP ${res.status}`);
}

async function sendBackupEmail(order, settings, sheetSaved) {
  const key = process.env.RESEND_API_KEY;
  const to = (process.env.CURDS_BACKUP_TO || "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!key || !to.length) return "off"; // backup not set up (yet)
  if (isDemo()) {
    if (order.name.includes("#failall")) throw new Error("demo: backup failure");
    console.log(`[curds demo] would send backup email (sheet ${sheetSaved ? "saved" : "FAILED"}):`, order.name);
    return;
  }
  const total = settings.pricePerLb ? `$${order.pounds * settings.pricePerLb}` : "";
  const rows = [
    ["Name", order.name], ["Email", order.email], ["Phone", order.phone || "(none)"],
    ["Pickup", `${order.pickup.name} · ${order.pickup.when}`], ["Pounds", order.pounds], ["Total", total], ["Batch", settings.orderBy],
  ];
  const warning = sheetSaved ? "" : `<p style="background:#FDECEA;border-left:4px solid #D91E18;padding:10px 12px;font-weight:bold">⚠️ This order did NOT reach the Google Sheet. Please add it to the Orders tab by hand.</p>`;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.CURDS_BACKUP_FROM || "CannonBelles Orders <onboarding@resend.dev>",
      to,
      reply_to: order.email,
      subject: `${sheetSaved ? "" : "⚠️ NOT IN SHEET: "}Fresh curd order: ${order.name}, ${order.pounds} lb, ${order.pickup.name}`,
      html: `${warning}<p>Backup copy of a fresh curd order from cannonbelles.com:</p><table cellpadding="6" style="border-collapse:collapse">${rows
        .map(([k, v]) => `<tr><td style="color:#666">${k}</td><td><strong>${esc(v)}</strong></td></tr>`)
        .join("")}</table>`,
    }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`backup HTTP ${res.status}`);
}

export async function POST(request) {
  let body;
  try { body = await request.json(); } catch { return fail(400, "Something went wrong. Please try again."); }

  // Spam trap: real people never fill in this hidden field. Pretend it worked.
  if (body.company) return NextResponse.json({ ok: true });

  const settings = await getCurdSettings({ fresh: true });
  if (!settings.takingOrders) return fail(409, "Sorry, we're not taking fresh curd orders right now. Please check back soon!");

  const { order, errors } = readOrder(body, settings);
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, errors }, { status: 422 });

  let sheetSaved = false;
  try { await saveToSheet(order, settings); sheetSaved = true; } catch (e) { console.error("[curds] sheet save failed:", e.message); }

  let backupSent = false;
  try { backupSent = (await sendBackupEmail(order, settings, sheetSaved)) !== "off"; } catch (e) { console.error("[curds] backup email failed:", e.message); }

  if (!sheetSaved && !backupSent) {
    return fail(502, `We couldn't save your order. Please call us at ${BUSINESS.phone.display} and we'll get you set up.`);
  }
  // The customer's confirmation email is sent by the sheet's script, so only promise it when the sheet saved.
  return NextResponse.json({ ok: true, pickup: order.pickup, pounds: order.pounds, total: settings.pricePerLb ? order.pounds * settings.pricePerLb : null, emailed: sheetSaved });
}
