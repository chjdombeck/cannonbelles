import Image from "next/image";
import Link from "next/link";
import SubpageNav from "@/components/SubpageNav";
import SubpageFooter from "@/components/SubpageFooter";
import CurdOrderForm from "@/components/CurdOrderForm";
import { getCurdSettings } from "@/lib/curds";
import { BUSINESS, TEL_HREF, SOCIAL, SHOP_URL } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/curds",
  title: "Fresh Cheese Curds | Order for Pickup | CannonBelles",
  description:
    "Order squeaky-fresh CannonBelles cheese curds for pickup in Cannon Falls, MN. See when the next batch is ready and reserve yours online.",
});

// Re-check the CannonBelles Google Sheet every 2 minutes for new dates / open-closed status.
export const revalidate = 120;

const facebook = SOCIAL.find((s) => s.icon === "facebook");

export default async function CurdsPage() {
  const s = await getCurdSettings();
  return (
    <div className="pg-cheese pg-curds">
      <SubpageNav current="/curds" />

      {/* Intro + status */}
      <section className="curd-hero">
        <div className="max-w-6xl mx-auto curd-hero-grid">
          <div>
            <p className="section-label mb-3">Made Fresh in Cannon Falls</p>
            <h1 className="font-display curd-h1">Fresh Cheese<br /><em>Curds</em></h1>
            <p className="curd-lede">Squeaky-good curds, made fresh in small batches at our Cannon Falls cheese plant. Reserve yours online, then pick them up the day they&apos;re ready.</p>
            {s.takingOrders ? (
              <p className="curd-status curd-status-open"><span className="curd-dot" aria-hidden="true"></span>Taking orders now{s.orderBy ? <> · order by <strong>{s.orderBy}</strong></> : null}</p>
            ) : (
              <p className="curd-status curd-status-closed"><span className="curd-dot" aria-hidden="true"></span>No fresh curds right now. Check back soon!</p>
            )}
            {s.takingOrders && <a href="#order" className="btn-primary curd-hero-btn">Order Fresh Curds</a>}
          </div>
          <div className="curd-hero-img card-shadow">
            <Image src="/images/cheese/curds-plain.jpg" alt="A bowl of fresh CannonBelles cheese curds next to a bag of curds" width={1264} height={842} sizes="(max-width: 767px) 92vw, 46vw" priority className="w-full h-full object-cover" />
          </div>
        </div>
      </section>

      {/* Order form, or "check back soon" */}
      <section id="order" className="curd-order-section">
        <div className="max-w-3xl mx-auto">
          {s.takingOrders ? (
            <div className="curd-card card-shadow">
              <div className="curd-card-head">
                <h2 className="font-display">Reserve Your Curds</h2>
                <p>{s.note || "Fresh plain cheese curds."}{s.pricePerLb ? <> <strong>${s.pricePerLb} per pound.</strong></> : null}</p>
              </div>
              <CurdOrderForm pickups={s.pickups} pricePerLb={s.pricePerLb} orderBy={s.orderBy} phoneDisplay={BUSINESS.phone.display} telHref={TEL_HREF} />
            </div>
          ) : (
            <div className="curd-card curd-closed card-shadow">
              <h2 className="font-display">The next batch isn&apos;t scheduled yet</h2>
              <p>We make fresh curds in small batches, and we post the dates here as soon as they&apos;re set. Check back soon, or follow us so you don&apos;t miss the next batch.</p>
              <div className="curd-closed-actions">
                {facebook && <a href={facebook.href} target="_blank" rel="noopener" className="btn-primary">Follow on Facebook</a>}
                <a href={TEL_HREF} className="curd-ghost">Call {BUSINESS.phone.display}</a>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="curd-how">
        <div className="max-w-5xl mx-auto">
          <h2 className="font-display curd-h2">How It Works</h2>
          <ol className="curd-steps">
            <li><span className="curd-step-num">1</span><h3 className="font-display">Reserve online</h3><p>Pick your pickup time and how many pounds. It takes about a minute.</p></li>
            <li><span className="curd-step-num">2</span><h3 className="font-display">Get a confirmation</h3><p>We&apos;ll email you the details. No payment needed online.</p></li>
            <li><span className="curd-step-num">3</span><h3 className="font-display">Pick up &amp; pay</h3><p>Grab your squeaky-fresh curds at your pickup time and pay right there.</p></li>
          </ol>
          <p className="curd-aside">
            Looking for our packaged flavored curds (dill, bacon, Grim Reaper and more)? They&apos;re available every day in our shop and <a href={`${SHOP_URL}/products/curds`} target="_blank" rel="noopener">online</a>. See all our cheeses on the <Link href="/cheese#curds">Artisanal Cheese page</Link>.
          </p>
        </div>
      </section>

      <SubpageFooter current="/curds" />
    </div>
  );
}
