"use client";

import { useState, type FormEvent } from "react";
import { X, CheckCircle } from "lucide-react";
import { useCart, calculateCheckoutTotals } from "@/store/cart-context";
import { IS_STORE_OUT_OF_STOCK, isProductInStock } from "@/data/products";
import { normalizeCouponCode, verifyCouponWithServer } from "@/utils/coupon";
import { sendEmailNotification } from "@/utils/notify";
import { submitOrderToSheet } from "@/utils/sheets";

function createReservationId(): string {
  const bytes = new Uint32Array(1);
  crypto.getRandomValues(bytes);
  return `DTU-${1000 + (bytes[0] % 9000)}`;
}

interface Props {
  onClose: () => void;
  appliedCoupon?: string;
  onCouponChange?: (code: string) => void;
}

export default function ReservationForm({ onClose, appliedCoupon }: Props) {
  const { items, clearCart, totalItems } = useCart();
  const outOfStock = IS_STORE_OUT_OF_STOCK || items.some((i) => !isProductInStock(i.productId));
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [wantsBackText, setWantsBackText] = useState<"no" | "yes">("no");
  const [backText, setBackText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [orderId, setOrderId] = useState("");
  const [error, setError] = useState("");

  const coupon = normalizeCouponCode(appliedCoupon);
  const totals = calculateCheckoutTotals(items, Boolean(coupon));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (outOfStock || items.length === 0) return;
    if (!name.trim() || !/^\d{10}$/.test(phone)) {
      setError("Please enter your name and valid 10-digit phone number.");
      return;
    }
    const cleanText = backText.trim().toUpperCase();
    if (wantsBackText === "yes" && !cleanText) {
      setError("Please enter what text you want printed.");
      return;
    }

    const couponCheck = coupon ? await verifyCouponWithServer(coupon, totalItems) : { ok: false, code: "" };
    const verifiedCode = couponCheck.ok ? couponCheck.code : "";
    const finalTotals = calculateCheckoutTotals(items, Boolean(verifiedCode));

    setSubmitting(true);
    const id = createReservationId();
    setOrderId(id);
    const timestampIst = new Date().toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short",
    });

    const itemsSummary = items.map((i) => `${i.name} (${i.size} × ${i.qty})`).join(" | ");
    const sheetRes = await submitOrderToSheet({
      orderId: id,
      customerName: name.trim(),
      phone,
      itemsSummary,
      totalQty: totalItems,
      hasCustomText: wantsBackText === "yes",
      customText: wantsBackText === "yes" ? cleanText : "",
      discountSummary: verifiedCode ? `Referral ${verifiedCode}` : "None",
      couponCode: verifiedCode,
      totalAmount: finalTotals.finalTotal,
      timestampIst,
    });

    void sendEmailNotification({
      subject: `🛍️ New Hoodie Order ${id} — ${name.trim()}`,
      skipSheets: sheetRes.ok,
      data: {
        Event: "Buy Hoodie Order Submitted",
        Order_ID: id,
        Customer_Name: name.trim(),
        Phone_Number: `+91 ${phone}`,
        Items_Ordered: itemsSummary,
        Final_Total: `₹${finalTotals.finalTotal.toLocaleString("en-IN")}`,
      },
    });

    setSubmitting(false);
    setSubmitted(true);
  };

  const handleDone = () => {
    clearCart();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] bg-[#1E1614]/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-[#E2D6C3] rounded-3xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2D6C3] bg-[#FAF6EE]">
          <h3 className="font-serif font-bold text-lg text-[#1E1614]">
            {submitted ? "Order Confirmed" : "Buy Hoodie"}
          </h3>
          <button
            onClick={submitted ? handleDone : onClose}
            className="p-1.5 rounded-full hover:bg-[#EAE0D0] text-[#1E1614] cursor-pointer"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {submitted ? (
          <div className="p-6 text-center space-y-4">
            <CheckCircle size={44} className="mx-auto text-emerald-700" />
            <p className="text-xs font-bold uppercase tracking-widest text-[#6E5D53]">
              Order ID • {orderId}
            </p>
            <p className="font-serif text-2xl font-bold text-[#1E1614]">
              Our team will contact you shortly!
            </p>
            <button
              onClick={handleDone}
              className="w-full py-3 rounded-full bg-[#781215] text-[#FAF6EE] text-xs font-bold tracking-widest uppercase cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-3">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your Name"
              className="w-full bg-[#FAF6EE] border border-[#E2D6C3] rounded-xl px-3.5 py-2.5 text-sm"
            />
            <input
              type="tel"
              required
              maxLength={10}
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
              placeholder="10-digit Phone Number"
              className="w-full bg-[#FAF6EE] border border-[#E2D6C3] rounded-xl px-3.5 py-2.5 text-sm"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setWantsBackText("no")}
                className={`flex-1 py-2 rounded-xl border text-xs font-bold ${
                  wantsBackText === "no" ? "bg-[#1E1614] text-white" : "bg-[#FAF6EE]"
                }`}
              >
                No Back Text
              </button>
              <button
                type="button"
                onClick={() => setWantsBackText("yes")}
                className={`flex-1 py-2 rounded-xl border text-xs font-bold ${
                  wantsBackText === "yes" ? "bg-[#781215] text-white" : "bg-[#FAF6EE]"
                }`}
              >
                Yes (+₹100)
              </button>
            </div>
            {wantsBackText === "yes" && (
              <input
                type="text"
                value={backText}
                onChange={(e) => setBackText(e.target.value)}
                placeholder="What text do you want?"
                className="w-full bg-[#FAF6EE] border border-[#E2D6C3] rounded-xl px-3.5 py-2.5 text-sm uppercase"
              />
            )}
            {error && <p className="text-xs text-[#781215] font-semibold">{error}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-full bg-[#781215] text-[#FAF6EE] text-xs font-bold tracking-widest uppercase cursor-pointer"
            >
              {submitting ? "Submitting..." : `Buy Hoodie • ₹${totals.finalTotal.toLocaleString("en-IN")}`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
