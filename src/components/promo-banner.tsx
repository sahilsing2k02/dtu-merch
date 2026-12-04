"use client";

import { Clock, Sparkles, Ticket, Users, Layers } from "lucide-react";
import { IS_STORE_OUT_OF_STOCK } from "@/data/products";
import { useOfferCountdown } from "@/utils/offer-timer";

const OFFER_TIERS = [
  {
    tag: "BUY 1–2",
    headline: "₹50 OFF",
    sub: "Apply any valid CR code",
    icon: Ticket,
  },
  {
    tag: "BUY 3–4",
    headline: "₹100 OFF / hoodie",
    sub: "Effective price ₹1,049 each",
    icon: Users,
  },
  {
    tag: "BUY 5+",
    headline: "₹150 OFF tier",
    sub: "Best bundle • Min ₹1,049/hoodie",
    icon: Layers,
  },
] as const;

export default function PromoBanner() {
  const countdown = useOfferCountdown();
  const expired = Boolean(countdown?.expired);

  const pad = (n: number) => String(n).padStart(2, "0");

  if (IS_STORE_OUT_OF_STOCK) {
    return (
      <section className="pt-5 pb-1">
        <div className="max-w-5xl mx-auto px-5 md:px-8">
          <div
            className="relative overflow-hidden rounded-3xl border px-6 sm:px-10 py-5 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#1E1614] border-[#3A2E2B] text-[#FAF6EE]"
            aria-live="polite"
          >
            <div className="text-center sm:text-left">
              <div className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#D96B6B] shrink-0" aria-hidden="true" />
                <span className="text-xs sm:text-[13px] font-bold tracking-[0.18em] uppercase text-[#F6D78E]">
                  Out of Stock • Ordering Closed
                </span>
              </div>
              <p className="text-xs sm:text-sm font-medium text-[#FAF6EE]/90 mt-1">
                Currently sold out — new orders are temporarily paused.
              </p>
            </div>
            <span className="px-4 py-2 rounded-full bg-white/10 border border-white/15 text-xs font-bold tracking-[0.16em] uppercase text-[#FAF6EE] shrink-0">
              Sold Out
            </span>
          </div>
        </div>
      </section>
    );
  }

  const timerUnits = [
    { label: "Days", value: countdown ? pad(countdown.days) : "--" },
    { label: "Hrs", value: countdown ? pad(countdown.hours) : "--" },
    { label: "Mins", value: countdown ? pad(countdown.minutes) : "--" },
    { label: "Secs", value: countdown ? pad(countdown.seconds) : "--" },
  ];

  return (
    <section className="pt-5 pb-1">
      <div className="max-w-5xl mx-auto px-5 md:px-8">
        <div
          className={`relative overflow-hidden rounded-3xl border px-5 sm:px-8 py-5 sm:py-6 shadow-lg ${
            expired
              ? "bg-[#1E1614] border-[#3A2E2B] text-[#FAF6EE]"
              : "bg-gradient-to-br from-[#831519] via-[#6E1013] to-[#520B0E] border-[#5E0D10] text-[#FAF6EE]"
          }`}
          aria-live="polite"
        >
          {/* Subtle luxury highlight sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-[#F6D78E]/10 blur-2xl"
          />

          {/* Top Row: Offer Heading + Countdown Timer */}
          <div className="relative flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex flex-col items-center md:items-start text-center md:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/20 border border-[#FAF6EE]/15 mb-2">
                {!expired && (
                  <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#F6D78E] opacity-80" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#F6D78E]" />
                  </span>
                )}
                <Clock size={12} className="text-[#F6D78E] shrink-0" />
                <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#F6D78E]">
                  {expired ? "Offer Window Closed" : "Launch Offer Ends In"}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-2.5 gap-y-1">
                <p className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#FAF6EE]">
                  Daylight Drop at{" "}
                  <span className="italic text-[#F6D78E]">₹1,149</span>
                </p>
                <span className="hidden sm:inline text-[#FAF6EE]/35">•</span>
                <p className="text-xs text-[#FAF6EE]/80 font-medium inline-flex items-center gap-1">
                  <Sparkles size={12} className="text-[#F6D78E] shrink-0" />
                  {expired
                    ? "4 Dec 2026, 11:59 PM IST"
                    : "Expires 4 Dec 2026, 11:59 PM IST"}
                </p>
              </div>
            </div>

            <div
              className={`grid grid-cols-4 gap-2 w-full max-w-xs md:w-auto md:max-w-none shrink-0 ${
                expired ? "opacity-70" : ""
              }`}
              role="timer"
              aria-label={
                expired
                  ? "Launch offer expired on 4 Dec 2026 at 11:59 PM IST"
                  : "Countdown until offer expires on 4 Dec 2026 at 11:59 PM IST"
              }
            >
              {timerUnits.map((unit) => (
                <div
                  key={unit.label}
                  className="rounded-2xl bg-[#FAF6EE] border border-[#E8D7BE] px-2.5 sm:px-3.5 py-2 text-center shadow-sm min-w-0 sm:min-w-[4.25rem]"
                >
                  <p className="font-serif text-2xl sm:text-[1.7rem] font-extrabold leading-none tabular-nums text-[#781215]">
                    {unit.value}
                  </p>
                  <p className="text-[9px] font-bold tracking-[0.16em] uppercase text-[#6E5D53] mt-1">
                    {unit.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Row: Clean 3-Card Offer Tiers */}
          {!expired && (
            <div className="relative mt-4 pt-4 border-t border-[#FAF6EE]/15 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {OFFER_TIERS.map((tier) => {
                const Icon = tier.icon;
                return (
                  <a
                    key={tier.tag}
                    href="#collection"
                    className="group flex items-center gap-3 rounded-2xl bg-black/18 hover:bg-black/28 border border-[#FAF6EE]/15 hover:border-[#F6D78E]/50 px-3.5 py-2.5 transition-all"
                  >
                    <span className="w-8 h-8 rounded-xl bg-[#F6D78E]/15 border border-[#F6D78E]/30 flex items-center justify-center text-[#F6D78E] shrink-0 group-hover:scale-105 transition-transform">
                      <Icon size={15} />
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="bg-[#F6D78E] text-[#1E1614] px-1.5 py-0.2 rounded-md text-[9px] font-extrabold tracking-wider uppercase shrink-0">
                          {tier.tag}
                        </span>
                        <span className="text-xs sm:text-[13px] font-bold text-[#FAF6EE] truncate">
                          {tier.headline}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#FAF6EE]/75 truncate mt-0.5">
                        {tier.sub}
                      </p>
                    </div>
                  </a>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
