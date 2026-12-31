"use client";

import { useRef, useState } from "react";

// Fresh curd pre-order form on /curds. Posts to /api/curds, which saves to the CannonBelles Google Sheet
// and sends a backup email. Pickup options and price come from the sheet's Settings tab.
const QUICK_LB = [1, 2, 3, 4];

export default function CurdOrderForm({ pickups, pricePerLb, orderBy, phoneDisplay, telHref }) {
  const [pickupId, setPickupId] = useState(pickups.length === 1 ? pickups[0].id : "");
  const [pounds, setPounds] = useState(1);
  const [more, setMore] = useState(false);
  const [fields, setFields] = useState({ name: "", email: "", phone: "", company: "" });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | done | error
  const [message, setMessage] = useState("");
  const [result, setResult] = useState(null);
  const formRef = useRef(null);

  const total = pricePerLb && pounds > 0 ? pounds * pricePerLb : null;
  const set = (k) => (e) => { setFields((f) => ({ ...f, [k]: e.target.value })); if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined })); };

  function validate() {
    const e = {};
    if (!pickupId) e.pickupId = "Please choose a pickup time.";
    if (!Number.isInteger(pounds) || pounds < 1 || pounds > 50) e.pounds = "Please choose 1 to 50 pounds.";
    if (!fields.name.trim()) e.name = "Please add your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(fields.email.trim())) e.email = "Please add a valid email so we can confirm your order.";
    return e;
  }

  async function onSubmit(ev) {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      const first = formRef.current?.querySelector(`[data-field="${Object.keys(e)[0]}"]`);
      first?.scrollIntoView({ behavior: "smooth", block: "center" });
      first?.querySelector("input, button")?.focus({ preventScroll: true });
      return;
    }
    setStatus("sending"); setMessage("");
    try {
      const res = await fetch("/api/curds", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...fields, pickupId, pounds }) });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setResult({ ...data, name: fields.name.trim().split(/\s+/)[0] });
        setStatus("done");
        if (typeof window.gtag === "function") window.gtag("event", "curd_order", { value: data.total || undefined, currency: "USD", pounds });
        formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      if (data.errors) setErrors(data.errors);
      setMessage(data.error || "Please check the highlighted fields.");
      setStatus("error");
    } catch {
      setMessage(`We couldn't reach our order system. Please try again, or call us at ${phoneDisplay}.`);
      setStatus("error");
    }
  }

  if (status === "done" && result) {
    return (
      <div ref={formRef} className="curd-done" role="status">
        <div className="curd-done-icon" aria-hidden="true">✓</div>
        <h2 className="font-display">Thanks, {result.name}! Your curds are reserved.</h2>
        <p className="curd-done-summary">
          <strong>{result.pounds} lb</strong> of fresh cheese curds{result.total ? <> · <strong>${result.total}</strong>, pay at pickup</> : null}
        </p>
        <p className="curd-done-pickup"><strong>Pick up:</strong> {result.pickup.when} at the {result.pickup.name}{result.pickup.where ? `, ${result.pickup.where}` : ""}</p>
        <p className="curd-done-note">
          {result.emailed ? "We just emailed you a confirmation. " : ""}Questions or need to change your order? Call us at <a href={telHref}>{phoneDisplay}</a>.
        </p>
      </div>
    );
  }

  return (
    <form ref={formRef} className="curd-form" onSubmit={onSubmit} noValidate>
      {/* Pickup */}
      <fieldset className="curd-field" data-field="pickupId" aria-describedby={errors.pickupId ? "err-pickup" : undefined}>
        <legend className="curd-label">1. Choose your pickup</legend>
        <div className="curd-pickups">
          {pickups.map((p) => (
            <button key={p.id} type="button" className={`curd-pickup${pickupId === p.id ? " is-on" : ""}`} aria-pressed={pickupId === p.id}
              onClick={() => { setPickupId(p.id); setErrors((x) => ({ ...x, pickupId: undefined })); }}>
              <span className="curd-pickup-check" aria-hidden="true">{pickupId === p.id ? "✓" : ""}</span>
              <span className="curd-pickup-when">{p.when}</span>
              <span className="curd-pickup-name">{p.name}</span>
              {p.where && <span className="curd-pickup-where">{p.where}</span>}
            </button>
          ))}
        </div>
        {errors.pickupId && <p id="err-pickup" className="curd-error">{errors.pickupId}</p>}
      </fieldset>

      {/* Pounds */}
      <fieldset className="curd-field" data-field="pounds">
        <legend className="curd-label">2. How many pounds?</legend>
        <div className="curd-chips">
          {QUICK_LB.map((n) => (
            <button key={n} type="button" className={`curd-chip${!more && pounds === n ? " is-on" : ""}`} aria-pressed={!more && pounds === n}
              onClick={() => { setMore(false); setPounds(n); setErrors((x) => ({ ...x, pounds: undefined })); }}>
              {n} lb
            </button>
          ))}
          <button type="button" className={`curd-chip${more ? " is-on" : ""}`} aria-pressed={more} onClick={() => { setMore(true); if (pounds < 5) setPounds(5); }}>
            More
          </button>
          {more && (
            <label className="curd-more">
              <input type="number" inputMode="numeric" min={1} max={50} value={pounds || ""} onChange={(e) => setPounds(Number.parseInt(e.target.value, 10) || 0)} aria-label="Number of pounds" />
              <span>lb</span>
            </label>
          )}
        </div>
        {errors.pounds && <p className="curd-error">{errors.pounds}</p>}
      </fieldset>

      {/* Contact */}
      <fieldset className="curd-field">
        <legend className="curd-label">3. Your info</legend>
        <div className="curd-inputs">
          <label className="curd-input" data-field="name">
            <span>Name</span>
            <input type="text" autoComplete="name" value={fields.name} onChange={set("name")} aria-invalid={!!errors.name} aria-describedby={errors.name ? "err-name" : undefined} />
            {errors.name && <em id="err-name" className="curd-error">{errors.name}</em>}
          </label>
          <label className="curd-input" data-field="email">
            <span>Email <small>(for your confirmation)</small></span>
            <input type="email" autoComplete="email" inputMode="email" value={fields.email} onChange={set("email")} aria-invalid={!!errors.email} aria-describedby={errors.email ? "err-email" : undefined} />
            {errors.email && <em id="err-email" className="curd-error">{errors.email}</em>}
          </label>
          <label className="curd-input" data-field="phone">
            <span>Phone <small>(optional, in case plans change)</small></span>
            <input type="tel" autoComplete="tel" inputMode="tel" value={fields.phone} onChange={set("phone")} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "err-phone" : undefined} />
            {errors.phone && <em id="err-phone" className="curd-error">{errors.phone}</em>}
          </label>
          {/* Spam trap, hidden from people */}
          <label className="curd-hp" aria-hidden="true">Company<input type="text" tabIndex={-1} autoComplete="off" value={fields.company} onChange={set("company")} /></label>
        </div>
      </fieldset>

      <div className="curd-submit">
        {status === "error" && message && <p className="curd-error curd-error-box" role="alert">{message}</p>}
        <div className="curd-total">
          {total ? <><span>Total</span><strong>${total}</strong><small>Pay when you pick up</small></> : <small>Pay when you pick up</small>}
        </div>
        <button type="submit" className="btn-primary curd-btn" disabled={status === "sending"}>
          {status === "sending" ? "Placing your order…" : "Place My Order"}
        </button>
        {orderBy && <p className="curd-deadline">Order by {orderBy}</p>}
      </div>
    </form>
  );
}
