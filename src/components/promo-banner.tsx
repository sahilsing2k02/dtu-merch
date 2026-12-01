"use client";

import { useState } from "react";
import { Check, Clock, Copy, Percent } from "lucide-react";
import { useOfferCountdown } from "@/utils/offer-timer";

export default function PromoBanner() {
  const [copied, setCopied] = useState(false);
  const countdown = useOfferCountdown();
  const expired = Boolean(countdown?.expired);
  const code = "DTU33";

  const pad = (n: number) => String(n).padStart(2, "0");
  const timerUnits = [
    { label: "Days", value: countdown ? pad(countdown.days) : "--" },
    { label: "Hrs", value: countdown ? pad(countdown.hours) : "--" },
    { label: "Mins", value: countdown ? pad(countdown.minutes) : "--" },
    { label: "Secs", value: countdown ? pad(countdown.seconds) : "--" },
  ];

  const handleCopy = async () => {
    if (expired) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <section className="pt-6 pb-2">
      <div className="max-w-5xl mx-auto px-5 md:px-8">
        <div className="relative overflow-hidden rounded-2xl bg-[#EFE4D6] border border-[#DECBB5] shadow-sm">
          {/* Ticket edge notches (left & right) */}
          <span
            aria-hidden="true"
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 z-10 w-6 h-6 rounded-full bg-[#FAF6EE] border border-[#DECBB5]"
          />
          <span
            aria-hidden="true"
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 z-10 w-6 h-6 rounded-full bg-[#FAF6EE] border border-[#DECBB5]"
          />

          <div className="relative px-6 sm:px-10 py-5 flex flex-col md:flex-row items-center justify-between gap-6">
            {/* Left: Offer Headline */}
            <div className="text-center md:text-left">
              <p className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-[#781215] leading-none">
                {expired ? "Offer Expired" : "Starting ₹799"}
              </p>
              <p className="text-[#1E1614] text-base sm:text-lg font-semibold mt-1.5">
                {expired ? (
                  <>Minimo ₹1,099 • Classico ₹1,399 (Standard MRP)</>
                ) : (
                  <>
                    Minimo ₹799 <span className="line-through opacity-65">₹1,099</span> • Classico ₹1,099 <span className="line-through opacity-65">₹1,399</span>
                  </>
                )}
              </p>
            </div>

            {/* Center: Coupon Ticket Pill */}
            <div className="flex flex-col items-center">
              <button
                onClick={handleCopy}
                disabled={expired}
                className={`group relative flex items-center gap-4 border border-[#E2D6C3] rounded-xl px-5 py-3 shadow-xs transition-all ${
                  expired
                    ? "bg-white/60 opacity-65 cursor-not-allowed"
                    : "bg-white hover:bg-[#FAF6EE] cursor-pointer"
                }`}
                title={expired ? "Launch offer has expired" : "Click to copy coupon code"}
              >
                {/* Inner ticket notches */}
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-[#F5E3D0] border border-[#E2D6C3]"
                />
                <span
                  aria-hidden="true"
                  className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-3 h-3 rounded-full bg-[#F5E3D0] border border-[#E2D6C3]"
                />

                <span className="text-[10px] font-bold tracking-[0.14em] uppercase text-[#6E5D53] text-left leading-tight">
                  Coupon
                  <br />
                  Code
                </span>
                <span className="h-6 w-[1px] bg-[#E2D6C3]" />
                <span
                  className={`text-lg sm:text-xl font-extrabold tracking-[0.16em] text-[#1E1614] ${
                    expired ? "line-through opacity-70" : ""
                  }`}
                >
                  {code}
                </span>
                {!expired && (
                  <span className="ml-1 text-[#781215]">
                    {copied ? <Check size={16} /> : <Copy size={15} />}
                  </span>
                )}
              </button>
              <p className="text-[11px] text-[#6E5D53] mt-2 tracking-wide text-center">
                {expired
                  ? "Launch offer ended on 4 Dec 2026, 11:59 PM IST"
                  : copied
                  ? "Code copied to clipboard!"
                  : "Valid on First 50 Campus Reservations | Till 4 Dec, 11:59 PM IST"}
              </p>
            </div>

            {/* Right: Decorative % Emblem */}
            <div className="hidden md:flex items-center justify-center w-16 h-16 rounded-2xl bg-white/70 border border-[#E2CCB3] text-[#781215] shadow-xs">
              <Percent size={32} strokeWidth={2.2} />
            </div>
          </div>

          {/* High-Contrast Oxblood Countdown Band */}
          <div
            className={`relative px-6 sm:px-10 py-4 border-t border-dashed flex flex-col md:flex-row items-center justify-between gap-4 ${
              expired
                ? "bg-[#1E1614] border-[#E2D6C3]/30 text-[#FAF6EE]"
                : "bg-gradient-to-r from-[#781215] via-[#6D1013] to-[#5E0D10] border-[#FAF6EE]/35 text-[#FAF6EE]"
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
                  ? "The 4 Dec 2026 (11:59 PM IST) promotional pricing has ended."
                  : "Offer expires 4 Dec 2026 at 11:59 PM IST • Standard pricing after deadline"}
              </p>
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
      </div>
    </section>
  );
}
