"use client";

import { useEffect, useState } from "react";

// Shows `children` until the given date/time (ISO string), then `after` (default: nothing).
// Pages are pre-built, so this check runs in the visitor's browser to retire time-limited notices on time.
export default function Until({ until, after = null, children }) {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const ms = Date.parse(until) - Date.now();
    if (ms <= 0) { setPast(true); return; }
    if (ms < 2147483647) { const t = setTimeout(() => setPast(true), ms); return () => clearTimeout(t); }
  }, [until]);
  return past ? after : children;
}
