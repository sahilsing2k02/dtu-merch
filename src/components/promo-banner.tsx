"use client";

import { useState } from "react";
import { Check, Clock, Copy, Ticket } from "lucide-react";
import { useOfferCountdown } from "@/utils/offer-timer";

const COUPON_TIERS = [
  { code: "BUY3", label: "Buy 3: ₹100 off/hoodie" },
  { code: "BUY5", label: "Buy 5: ₹150 off/hoodie" },
] as const;

export default function PromoBanner() {
  const countdown = useOfferCountdown();
  const expired = Boolean(countdown?.expired);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleCopy = async (code: string) => {
    if (expired) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode((prev) => (prev === code ? null : prev)), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const pad = (n: number) => String(n).padStart(2, "0");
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
          className={`relative overflow-hidden rounded-2xl border px-6 sm:px-10 py-4 sm:py-5 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4 ${
            expired
              ? "bg-[#1E1614] border-[#3A2E2B] text-[#FAF6EE]"
              : "bg-gradient-to-r from-[#781215] via-[#6D1013] to-[#5E0D10] border-[#5E0D10] text-[#FAF6EE]"
          }`}
          aria-live="polite"
        >
          <div className="flex flex-col items-center md:items-start text-center md:text-left">
            <div className="inline-flex items-center gap-2">
              {!expired && (
                <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#F6D78E] opacity-80" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#F6D78E]" />
                </span>
              )}
              <Clock size={14} className="text-[#F6D78E] shrink-0" />
              <span className="text-xs sm:text-[13px] font-bold tracking-[0.18em] uppercase text-[#FAF6EE]">
                {expired ? "Offer Expired" : "Launch Offer Ends In"}
              </span>
            </div>
            <p className="text-xs sm:text-sm font-medium text-[#FAF6EE]/90 mt-1">
              {expired
                ? "The 4 Dec 2026 (11:59 PM IST) launch window has ended."
                : "Offer expires 4 Dec 2026 at 11:59 PM IST"}
            </p>
            {!expired && (
              <div className="mt-2.5 flex flex-wrap items-center justify-center md:justify-start gap-2">
                {COUPON_TIERS.map((tier) => {
                  const isCopied = copiedCode === tier.code;
                  return (
                    <button
                      key={tier.code}
                      type="button"
                      onClick={() => handleCopy(tier.code)}
                      title={`Click to copy coupon code ${tier.code}`}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/14 hover:bg-white/22 border border-[#FAF6EE]/25 text-[11px] font-semibold text-[#FAF6EE] transition-colors cursor-pointer"
                    >
                      <Ticket size={11} className="text-[#F6D78E] shrink-0" />
                      <span className="bg-[#F6D78E] text-[#1E1614] px-1.5 py-0.2 rounded-full text-[10px] font-extrabold tracking-wider">
                        {isCopied ? "COPIED" : tier.code}
                      </span>
                      <span className="text-[#FAF6EE]">{tier.label}</span>
                      {isCopied ? (
                        <Check size={11} className="text-[#F6D78E] shrink-0" />
                      ) : (
                        <Copy size={11} className="text-[#F6D78E]/85 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div
            className={`grid grid-cols-4 gap-2 sm:gap-2.5 w-full max-w-xs md:w-auto md:max-w-none ${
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
                className="rounded-xl bg-[#FAF6EE] border border-[#E8D7BE] px-2.5 sm:px-3.5 py-2 text-center shadow-sm min-w-0 sm:min-w-[4.5rem]"
              >
                <p className="font-serif text-2xl sm:text-[1.75rem] font-extrabold leading-none tabular-nums text-[#781215]">
                  {unit.value}
                </p>
                <p className="text-[10px] font-bold tracking-[0.14em] uppercase text-[#1E1614] mt-1">
                  {unit.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
