"use client";

import Script from "next/script";
import { useEffect } from "react";
import { GA_ID, ORDER_ONLINE_URL, SHOP_URL } from "@/lib/site";

// Google Analytics 4. Rendered only on the live site (see app/layout.js), so localhost and preview
// deployments never count. Page views (including in-site navigation) come from GA itself;
// the click listener adds the actions that matter to the business.
const host = (url) => new URL(url).host;
const ORDER_HOST = host(ORDER_ONLINE_URL);
const SHOP_HOST = host(SHOP_URL);

function eventFor(a) {
  if (a.protocol === "tel:") return "phone_click";
  if (a.protocol === "mailto:") return "email_click";
  if (a.host === ORDER_HOST) return "order_online_click";
  if (a.host === SHOP_HOST) return "shop_click";
  if (a.host === "www.google.com" && a.pathname.startsWith("/maps")) return "directions_click";
  return null;
}

export default function Analytics() {
  useEffect(() => {
    const onClick = (e) => {
      const a = e.target.closest?.("a[href]");
      const name = a && eventFor(a);
      if (!name || typeof window.gtag !== "function") return;
      // Never send email addresses to Google Analytics.
      const details = name === "email_click" ? {} : { link_url: a.href, link_text: a.textContent.replace(/\s+/g, " ").trim().slice(0, 100) };
      window.gtag("event", name, { ...details, transport_type: "beacon" });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return (
    <>
      <Script id="ga-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${GA_ID}');`}
      </Script>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
    </>
  );
}
