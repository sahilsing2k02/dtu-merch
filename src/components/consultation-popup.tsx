"use client";

import { useEffect, useState, type FormEvent } from "react";
import { PhoneCall, X, CheckCircle2, Sparkles } from "lucide-react";
import { submitConsultationToSheet } from "@/utils/sheets";
import { sendEmailNotification } from "@/utils/notify";

const DISMISS_KEY = "dtu_consult_dismissed_v1";
const DONE_KEY = "dtu_consult_submitted_v1";

export default function ConsultationPopup() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      if (localStorage.getItem(DONE_KEY) || sessionStorage.getItem(DISMISS_KEY)) {
        return;
      }
    } catch {
      // Ignore storage access errors
    }

    const timer = setTimeout(() => {
      setOpen(true);
    }, 10000);

    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setOpen(false);
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Ignore storage errors
    }
  };

  const handlePhoneChange = (raw: string) => {
    let digits = raw.replace(/\D/g, "");
    if (digits.length > 10 && digits.startsWith("91")) digits = digits.slice(2);
    setPhone(digits.slice(0, 10));
    if (error) setError("");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!/^\d{10}$/.test(phone)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    setSubmitting(true);
    const timestampIst = new Date().toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short",
    });

    const cleanName = name.trim();
    const sheetRes = await submitConsultationToSheet({
      name: cleanName || "Website Visitor",
      phone,
      timestampIst,
      source: "10s Product Details Popup",
    });

    // Optional backup notification + fallback sheet sync
    const emailOk = await sendEmailNotification({
      subject: `📞 Callback Request: +91 ${phone}${cleanName ? ` (${cleanName})` : ""}`,
      skipSheets: sheetRes.ok,
      data: {
        Event: "Consultation Call Request (10s Popup)",
        Name: cleanName || "Not provided",
        Phone: `+91 ${phone}`,
      },
    });

    setSubmitting(false);
    if (sheetRes.configured && !sheetRes.ok) {
      setError("Could not save to Google Sheet right now. Please try again.");
      return;
    }
    if (!sheetRes.ok && !emailOk) {
      setError("Unable to submit right now. Please try again.");
      return;
    }

    setSubmitted(true);
    try {
      localStorage.setItem(DONE_KEY, "1");
    } catch {
      // Ignore storage errors
    }
  };

  if (!open) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-[#1E1614]/55 backdrop-blur-xs animate-fade-in"
        onClick={handleClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="consult-popup-title"
        className="fixed inset-x-4 top-1/2 -translate-y-1/2 z-50 max-w-md mx-auto bg-[#FAF6EE] border border-[#E2D6C3] rounded-3xl shadow-2xl overflow-hidden animate-scale-up"
      >
        <div className="bg-gradient-to-r from-[#781215] via-[#6D1013] to-[#5E0D10] px-6 py-4 flex items-center justify-between text-[#FAF6EE]">
          <div className="inline-flex items-center gap-2">
            <Sparkles size={15} className="text-[#F6D78E]" />
            <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#F6D78E]">
              DTU Merch Concierge
            </span>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close popup"
            className="p-1 rounded-full hover:bg-white/15 text-[#FAF6EE] transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6">
          {submitted ? (
            <div className="text-center py-3">
              <CheckCircle2 size={44} className="mx-auto text-emerald-700 mb-3" />
              <h3 className="font-serif text-2xl font-bold text-[#1E1614] mb-1.5">
                Request Received
              </h3>
              <p className="text-sm text-[#6E5D53] mb-5">
                Thank you{name.trim() ? `, ${name.trim()}` : ""}! Our team will call{" "}
                <strong className="text-[#1E1614]">+91 {phone}</strong> shortly with sizing,
                fabric, and bulk discount details.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="w-full py-3 rounded-full bg-[#781215] text-[#FAF6EE] text-xs font-bold tracking-[0.18em] uppercase hover:bg-[#5E0D10] transition-colors cursor-pointer"
              >
                Continue Exploring
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <h3
                  id="consult-popup-title"
                  className="font-serif text-2xl font-bold text-[#1E1614] leading-snug"
                >
                  Get a call from our team to get better details about the product
                </h3>
                <p className="text-xs text-[#6E5D53] mt-1.5 leading-relaxed">
                  Confused about 400 GSM sizing, custom backside print, or CR group deals?
                  Drop your number and our DTU team will reach out right away.
                </p>
              </div>

              <div className="bg-white border border-[#E2D6C3] rounded-2xl p-4 space-y-3">
                <div>
                  <label className="text-[11px] font-bold text-[#6E5D53] tracking-[0.14em] uppercase block mb-1">
                    Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rohan Sharma"
                    className="w-full bg-[#FAF6EE] border border-[#E2D6C3] rounded-xl px-3.5 py-2.5 text-sm text-[#1E1614] placeholder:text-[#A49486] focus:border-[#781215] focus:bg-white outline-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-[#6E5D53] tracking-[0.14em] uppercase block mb-1">
                    Phone / WhatsApp Number *
                  </label>
                  <div className="flex">
                    <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-[#E2D6C3] bg-[#F3ECE0] text-sm font-semibold text-[#1E1614] select-none">
                      +91
                    </span>
                    <input
                      type="tel"
                      inputMode="numeric"
                      required
                      value={phone}
                      onChange={(e) => handlePhoneChange(e.target.value)}
                      placeholder="10-digit mobile number"
                      maxLength={10}
                      className="w-full bg-[#FAF6EE] border border-[#E2D6C3] rounded-r-xl px-3.5 py-2.5 text-sm text-[#1E1614] placeholder:text-[#A49486] focus:border-[#781215] focus:bg-white outline-none"
                    />
                  </div>
                </div>
              </div>

              {error && (
                <p className="text-xs font-semibold text-[#781215] bg-[#781215]/10 border border-[#781215]/25 rounded-xl px-3 py-2">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-full bg-[#781215] text-[#FAF6EE] font-bold text-xs tracking-[0.18em] uppercase hover:bg-[#5E0D10] disabled:opacity-70 transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-md shadow-[#781215]/15"
              >
                <PhoneCall size={14} />
                {submitting ? "Requesting Callback..." : "Request a Free Callback"}
              </button>

              <button
                type="button"
                onClick={handleClose}
                className="w-full text-center text-[11px] font-semibold text-[#6E5D53] hover:text-[#1E1614] transition-colors cursor-pointer"
              >
                Maybe later, take me back to the store
              </button>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
