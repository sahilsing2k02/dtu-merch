"use client";

import { useEffect, useState } from "react";

// 4 Dec 2026, 11:59:59 PM IST (UTC+05:30)
export const OFFER_DEADLINE_ISO = "2026-12-04T23:59:59+05:30";
export const OFFER_DEADLINE_MS = Date.parse(OFFER_DEADLINE_ISO);

export interface OfferCountdown {
  expired: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export function getOfferCountdown(nowMs: number = Date.now()): OfferCountdown {
  const diff = Math.max(0, OFFER_DEADLINE_MS - nowMs);
  if (diff <= 0) {
    return { expired: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const totalSeconds = Math.floor(diff / 1000);
  return {
    expired: false,
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

export function useOfferCountdown(): OfferCountdown | null {
  const [countdown, setCountdown] = useState<OfferCountdown | null>(null);

  useEffect(() => {
    let active = true;
    const sync = () => {
      if (!active) return;
      setCountdown(getOfferCountdown());
    };
    // Defer initial client sync to avoid SSR/client timestamp hydration mismatch
    queueMicrotask(sync);
    const id = setInterval(sync, 1000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, []);

  return countdown;
}
