import Image from "next/image";
import { SHOP_ALL_URL } from "@/lib/site";
import Link from "next/link";
import { getGiftBoxes } from "@/lib/gifts";
import { getCurdSettings } from "@/lib/curds";
import ExternalIcon from "@/components/ExternalIcon";

// Home page "Shop Online" section (year-round): product previews from the CannonBelles Shopify store.
export default async function GiftBoxes() {
  const [boxes, curds] = await Promise.all([getGiftBoxes(), getCurdSettings()]);
  return (
    <section id="gifts" className="gifts-section">
      <div className="gifts-glow" aria-hidden="true"></div>
      <div className="relative max-w-7xl mx-auto">
        <div className="gifts-head">
          <p className="gifts-label">Shop Online</p>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-white" style={{ letterSpacing: "-0.03em", lineHeight: "1.1" }}>
            Take Home a Taste of<br /><em>Cannon Falls</em>
          </h2>
          <p className="gifts-intro">Award-winning cheese and local favorites, packed into boxes that make a great gift or a treat for yourself. Order anytime from our online store.</p>
        </div>

        <div className="gifts-track">
          {boxes.map((b) => (
            <a key={b.handle} href={b.url} target="_blank" rel="noopener" className="gift-card">
              <div className="gift-card-img">
                <Image src={b.image.src} alt={b.name} width={b.image.width} height={b.image.height} sizes="(max-width: 767px) 78vw, (max-width: 1023px) 45vw, 380px" className="w-full h-full object-cover" />
                {!b.available && <span className="gift-soldout">Sold out</span>}
              </div>
              <div className="gift-card-body">
                <div className="gift-card-top">
                  <h3 className="font-display text-xl font-bold text-charcoal" style={{ letterSpacing: "-0.02em" }}>{b.name}</h3>
                  <p className="gift-price">${b.price}{b.priceNote ? <span> {b.priceNote}</span> : null}</p>
                </div>
                <p className="gift-desc">{b.desc}</p>
                <span className="gift-cta">Shop this box <ExternalIcon /></span>
              </div>
            </a>
          ))}
        </div>

        <div className="gifts-foot">
          <a href={SHOP_ALL_URL} target="_blank" rel="noopener" className="btn-primary">Shop All Cheese Online <ExternalIcon /></a>
        </div>

        {/* Fresh curds for local pickup (status comes from the CannonBelles curd Google Sheet) */}
        <div className="curd-callout">
          <div>
            <p className="curd-callout-title">
              {curds.takingOrders && <span className="curd-callout-live">Ordering open</span>}
              Fresh Cheese Curds for Pickup
            </p>
            <p className="curd-callout-sub">
              {curds.takingOrders
                ? `Made fresh this week in Cannon Falls.${curds.orderBy ? ` Order by ${curds.orderBy}.` : ""}`
                : "Squeaky-fresh curds, made in small batches. See when the next batch is ready."}
            </p>
          </div>
          <Link href="/curds" className="curd-callout-btn">{curds.takingOrders ? "Order for Pickup" : "See Fresh Curds"} <span aria-hidden="true">→</span></Link>
        </div>
      </div>
    </section>
  );
}
