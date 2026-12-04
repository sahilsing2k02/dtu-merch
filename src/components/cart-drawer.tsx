"use client";

import { useState, type FormEvent } from "react";
import {
  X,
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  Ticket,
  CheckCircle2,
  PhoneCall,
} from "lucide-react";
import { IS_STORE_OUT_OF_STOCK, isProductInStock, products } from "@/data/products";
import {
  useCart,
  calculateCheckoutTotals,
  CUSTOM_BACK_TEXT_EXTRA,
  type CartItem,
} from "@/store/cart-context";
import { normalizeCouponCode, verifyCouponWithServer } from "@/utils/coupon";
import { sendEmailNotification } from "@/utils/notify";
import { submitOrderToSheet } from "@/utils/sheets";

interface Props {
  open: boolean;
  onClose: () => void;
}

interface ConfirmedOrder {
  orderId: string;
  name: string;
  phone: string;
  itemsSummary: string;
  totalQty: number;
  hasCustomText: boolean;
  customTextSummary: string;
  discountSummary: string;
  finalTotal: number;
}

interface UnitSlot {
  slotKey: string;
  ordinalLabel: string;
  item: CartItem;
  baseUnitPrice: number;
  wantsCustom: boolean;
  customText: string;
}

function ordinalLabel(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th Hoodie`;
  const mod10 = n % 10;
  if (mod10 === 1) return `${n}st Hoodie`;
  if (mod10 === 2) return `${n}nd Hoodie`;
  if (mod10 === 3) return `${n}rd Hoodie`;
  return `${n}th Hoodie`;
}

function createOrderId(): string {
  const bytes = new Uint32Array(1);
  crypto.getRandomValues(bytes);
  return `DTU-${1000 + (bytes[0] % 9000)}`;
}

export default function CartDrawer({ open, onClose }: Props) {
  const { items, updateQty, removeItem, clearCart, totalItems } = useCart();
  const outOfStock = IS_STORE_OUT_OF_STOCK || items.some((i) => !isProductInStock(i.productId));

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [slotChoices, setSlotChoices] = useState<Record<string, "no" | "yes">>({});
  const [slotTexts, setSlotTexts] = useState<Record<string, string>>({});

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [checkingCoupon, setCheckingCoupon] = useState(false);
  const [couponFeedback, setCouponFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(null);

  if (!open) return null;

  const effectiveCoupon = totalItems <= 2 ? appliedCoupon : "";

  // Expand cart items into individual hoodie slots (1st Hoodie, 2nd Hoodie, 3rd Hoodie, ...)
  const unitSlots: UnitSlot[] = [];
  let runningIdx = 1;
  for (const item of items) {
    const catalogMatch =
      products.find(
        (p) => p.id === item.productId || p.name.toLowerCase() === item.name.toLowerCase()
      ) || products[0];
    const baseUnitPrice = catalogMatch?.price ?? 1149;
    const prefilled = item.customName?.trim() || "";

    for (let u = 0; u < item.qty; u++) {
      const slotKey = `${item.productId}-${item.color}-${item.size}#${u}`;
      const choice = slotChoices[slotKey] ?? (prefilled ? "yes" : "no");
      const textVal = slotTexts[slotKey] ?? prefilled;
      unitSlots.push({
        slotKey,
        ordinalLabel: ordinalLabel(runningIdx++),
        item,
        baseUnitPrice,
        wantsCustom: choice === "yes",
        customText: textVal,
      });
    }
  }

  // Per-unit CartItem array for exact checkout totals & ₹1,049 floor enforcement
  const perUnitCartItems: CartItem[] = unitSlots.map((slot) => ({
    ...slot.item,
    qty: 1,
    price: slot.baseUnitPrice + (slot.wantsCustom ? CUSTOM_BACK_TEXT_EXTRA : 0),
  }));

  const {
    subtotal: computedSubtotal,
    couponDiscount,
    referralEligible,
    bulkPerUnit,
    bulkDiscount,
    finalTotal: finalPrice,
  } = calculateCheckoutTotals(perUnitCartItems, Boolean(effectiveCoupon));

  const customCount = unitSlots.filter((s) => s.wantsCustom).length;

  const handlePhoneChange = (raw: string) => {
    let digits = raw.replace(/\D/g, "");
    if (digits.length > 10 && digits.startsWith("91")) digits = digits.slice(2);
    setPhone(digits.slice(0, 10));
    if (formError) setFormError("");
  };

  const handleApplyCoupon = async () => {
    setFormError("");
    if (!couponInput.trim()) {
      setAppliedCoupon("");
      setCouponFeedback(null);
      return;
    }
    setCheckingCoupon(true);
    try {
      const res = await verifyCouponWithServer(couponInput, totalItems);
      if (!res.ok) {
        setAppliedCoupon("");
        setCouponFeedback({ ok: false, text: res.error || "Invalid referral code" });
        return;
      }
      setCouponInput(res.code);
      setAppliedCoupon(res.code);
      setCouponFeedback({ ok: true, text: `✓ CR code ${res.code} applied (-₹50 off)` });
    } finally {
      setCheckingCoupon(false);
    }
  };

  const handleBuyHoodie = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (outOfStock || items.length === 0) return;

    const cleanName = customerName.trim();
    if (!cleanName) {
      setFormError("Please enter your name.");
      return;
    }

    if (!/^\d{10}$/.test(phone)) {
      setFormError("Please enter an exact 10-digit phone number.");
      return;
    }

    for (const slot of unitSlots) {
      if (slot.wantsCustom && !slot.customText.trim()) {
        setFormError(
          totalItems === 1
            ? 'Please enter the text you want printed on the backside, or choose "No".'
            : `Please enter the backside text for ${slot.ordinalLabel} (${slot.item.size}), or choose "No".`
        );
        return;
      }
    }

    // Re-check CR code if user typed one without clicking Apply
    let finalCoupon = effectiveCoupon;
    if (!finalCoupon && couponInput.trim() && referralEligible && normalizeCouponCode(couponInput)) {
      const res = await verifyCouponWithServer(couponInput, totalItems);
      if (res.ok) {
        finalCoupon = res.code;
        setAppliedCoupon(res.code);
      } else {
        setFormError(res.error || "Invalid CR code.");
        return;
      }
    }
    if (!referralEligible) finalCoupon = "";

    const submitTotals = calculateCheckoutTotals(perUnitCartItems, Boolean(finalCoupon));

    setSubmitting(true);
    const orderId = createOrderId();
    const timestampIst = new Date().toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short",
    });

    const itemsSummary = items
      .map((i) => `${i.name} (${i.size} × ${i.qty})`)
      .join(" | ");

    const hasAnyCustom = unitSlots.some((s) => s.wantsCustom);
    const customTextSummary = !hasAnyCustom
      ? "No"
      : unitSlots.length === 1
      ? unitSlots[0].customText.trim().toUpperCase()
      : unitSlots
          .map((s) =>
            s.wantsCustom
              ? `${s.ordinalLabel} (${s.item.size}): ${s.customText.trim().toUpperCase()}`
              : `${s.ordinalLabel} (${s.item.size}): No`
          )
          .join(" | ");

    const discountParts: string[] = [];
    if (submitTotals.bulkDiscount > 0) {
      discountParts.push(
        `Bundle ${totalItems >= 5 ? "5+" : "3–4"} (-₹${submitTotals.bulkDiscount.toLocaleString("en-IN")})`
      );
    }
    if (submitTotals.couponDiscount > 0 && finalCoupon) {
      discountParts.push(`CR Code ${finalCoupon} (-₹${submitTotals.couponDiscount})`);
    }
    const discountSummary = discountParts.length > 0 ? discountParts.join(" + ") : "None";

    const sheetRes = await submitOrderToSheet({
      orderId,
      customerName: cleanName,
      phone,
      itemsSummary,
      totalQty: totalItems,
      hasCustomText: hasAnyCustom,
      customText: hasAnyCustom ? customTextSummary : "",
      discountSummary,
      couponCode: finalCoupon,
      totalAmount: submitTotals.finalTotal,
      timestampIst,
    });

    const emailOk = await sendEmailNotification({
      subject: `🛍️ New Hoodie Order ${orderId} — ${cleanName} (₹${submitTotals.finalTotal.toLocaleString("en-IN")})`,
      skipSheets: sheetRes.ok,
      data: {
        Event: "Buy Hoodie Order Submitted",
        Order_ID: orderId,
        Customer_Name: cleanName,
        Phone_Number: `+91 ${phone}`,
        Items_Ordered: itemsSummary,
        Total_Quantity: totalItems,
        Backside_Custom_Text: customTextSummary,
        Discount_Applied: discountSummary,
        Final_Total: `₹${submitTotals.finalTotal.toLocaleString("en-IN")}`,
      },
    });

    setSubmitting(false);
    if (sheetRes.configured && !sheetRes.ok && !emailOk) {
      setFormError("Could not submit your order right now. Please try again.");
      return;
    }
    setConfirmedOrder({
      orderId,
      name: cleanName,
      phone,
      itemsSummary,
      totalQty: totalItems,
      hasCustomText: hasAnyCustom,
      customTextSummary,
      discountSummary,
      finalTotal: submitTotals.finalTotal,
    });
    clearCart();
  };

  const handleCloseDrawer = () => {
    if (confirmedOrder) {
      setConfirmedOrder(null);
      setSlotChoices({});
      setSlotTexts({});
      setCouponFeedback(null);
      setFormError("");
    }
    onClose();
  };

  const inputClass =
    "w-full bg-[#FAF6EE] border border-[#E2D6C3] rounded-xl px-3.5 py-2.5 text-sm text-[#1E1614] placeholder:text-[#A49486] focus:border-[#781215] focus:bg-white outline-none transition-colors";

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-[#1E1614]/55 backdrop-blur-xs animate-fade-in"
        onClick={handleCloseDrawer}
      />

      <div className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-[#FAF6EE] border-l border-[#E2D6C3] shadow-2xl animate-slide-in-right flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2D6C3] bg-white/80">
          <div className="flex items-center gap-2.5">
            <ShoppingBag size={18} className="text-[#781215]" />
            <h2 className="font-serif font-bold text-2xl text-[#1E1614]">
              {confirmedOrder ? (
                "Order Confirmed"
              ) : (
                <>
                  Your Bag <span className="text-[#781215]">({totalItems})</span>
                </>
              )}
            </h2>
          </div>
          <button
            onClick={handleCloseDrawer}
            className="p-2 rounded-full hover:bg-[#F3ECE0] text-[#1E1614] transition-colors cursor-pointer"
            aria-label="Close cart"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {confirmedOrder ? (
            <div className="text-center py-6 space-y-5">
              <div className="w-16 h-16 mx-auto rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
                <CheckCircle2 size={36} />
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#6E5D53] mb-1">
                  Order ID • {confirmedOrder.orderId}
                </p>
                <h3 className="font-serif text-2xl font-bold text-[#1E1614]">
                  Our team will contact you shortly!
                </h3>
                <p className="text-xs text-[#6E5D53] mt-1.5 leading-relaxed">
                  We have saved your order details and will call or WhatsApp{" "}
                  <strong className="text-[#1E1614]">+91 {confirmedOrder.phone}</strong> shortly
                  to confirm sizing, back print, and pickup.
                </p>
              </div>

              <div className="text-left bg-white border border-[#E2D6C3] rounded-2xl p-4 space-y-2 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-[#6E5D53]">Name</span>
                  <strong className="text-[#1E1614]">{confirmedOrder.name}</strong>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#6E5D53]">Phone</span>
                  <strong className="text-[#1E1614]">+91 {confirmedOrder.phone}</strong>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#6E5D53]">Items</span>
                  <strong className="text-[#1E1614] text-right">{confirmedOrder.itemsSummary}</strong>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#6E5D53] shrink-0">Backside Print</span>
                  <strong className="text-[#1E1614] text-right">
                    {confirmedOrder.hasCustomText
                      ? confirmedOrder.customTextSummary
                      : "No (Standard)"}
                  </strong>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#6E5D53]">Discounts</span>
                  <strong className="text-emerald-700 text-right">{confirmedOrder.discountSummary}</strong>
                </div>
                <div className="flex justify-between gap-2 pt-2 border-t border-[#E2D6C3]">
                  <span className="font-bold uppercase tracking-wider text-[#1E1614]">Final Total</span>
                  <strong className="font-serif text-lg text-[#781215]">
                    ₹{confirmedOrder.finalTotal.toLocaleString("en-IN")}
                  </strong>
                </div>
              </div>

              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F3ECE0] border border-[#E2D6C3] text-[11px] font-semibold text-[#781215]">
                <PhoneCall size={13} />
                Our team will connect with you shortly
              </div>

              <button
                type="button"
                onClick={handleCloseDrawer}
                className="w-full py-3.5 rounded-full bg-[#781215] text-[#FAF6EE] text-xs font-bold tracking-[0.18em] uppercase hover:bg-[#5E0D10] transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-[#F3ECE0] border border-[#E2D6C3] flex items-center justify-center text-[#781215]">
                <ShoppingBag size={22} />
              </div>
              <p className="font-serif text-xl font-bold text-[#1E1614] mb-1">
                {IS_STORE_OUT_OF_STOCK ? "Currently Out of Stock" : "Your bag is empty"}
              </p>
              <p className="text-[#6E5D53] text-xs mb-5">
                {IS_STORE_OUT_OF_STOCK
                  ? "Ordering is temporarily closed."
                  : "Add the Daylight hoodie to customize and buy."}
              </p>
              <button
                onClick={handleCloseDrawer}
                className="px-6 py-2.5 rounded-full bg-[#781215] text-[#FAF6EE] text-xs font-bold tracking-[0.16em] uppercase hover:bg-[#5E0D10] transition-colors cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <form id="dtu-cart-buy-form" onSubmit={handleBuyHoodie} className="space-y-4">
              {/* Items */}
              <div className="space-y-2.5">
                {items.map((item) => {
                  const catalogMatch =
                    products.find(
                      (p) =>
                        p.id === item.productId ||
                        p.name.toLowerCase() === item.name.toLowerCase()
                    ) || products[0];
                  const baseUnitPrice = catalogMatch?.price ?? 1149;
                  const matchingSlots = unitSlots.filter((s) => s.item === item);
                  const rowTotal = matchingSlots.reduce(
                    (sum, s) => sum + s.baseUnitPrice + (s.wantsCustom ? CUSTOM_BACK_TEXT_EXTRA : 0),
                    0
                  );

                  return (
                    <div
                      key={`${item.productId}-${item.color}-${item.size}`}
                      className="flex gap-3 bg-white rounded-2xl border border-[#E2D6C3] p-3.5 shadow-xs"
                    >
                      <div className="flex-1 min-w-0">
                        <h4 className="font-serif font-bold text-base text-[#1E1614] truncate">
                          {item.name}
                        </h4>
                        <p className="text-[#6E5D53] text-xs mt-0.5">
                          Size {item.size} • Base ₹{baseUnitPrice.toLocaleString("en-IN")}/hoodie
                        </p>
                        <p className="font-bold text-sm text-[#781215] mt-1.5">
                          ₹{rowTotal.toLocaleString("en-IN")}
                        </p>
                      </div>

                      <div className="flex flex-col items-end justify-between">
                        <button
                          type="button"
                          onClick={() => removeItem(item.productId, item.color, item.size)}
                          className="text-[#9B8B7E] hover:text-[#781215] transition-colors cursor-pointer p-1"
                          aria-label="Remove"
                        >
                          <Trash2 size={14} />
                        </button>
                        <div className="flex items-center border border-[#E2D6C3] rounded-full bg-[#FAF6EE]">
                          <button
                            type="button"
                            onClick={() => updateQty(item.productId, item.color, item.size, item.qty - 1)}
                            className="p-1.5 hover:text-[#781215] transition-colors cursor-pointer"
                            aria-label="Decrease"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="px-2.5 text-xs font-bold text-[#1E1614]">{item.qty}</span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.productId, item.color, item.size, item.qty + 1)}
                            className="p-1.5 hover:text-[#781215] transition-colors cursor-pointer"
                            aria-label="Increase"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Step 1 & 2: User Details + Per-Hoodie Backside Text */}
              <div className="bg-white border border-[#E2D6C3] rounded-2xl p-4 space-y-3 shadow-xs">
                <p className="text-[11px] font-bold tracking-[0.16em] uppercase text-[#781215]">
                  Your Details
                </p>

                <div>
                  <label className="text-[11px] font-bold text-[#6E5D53] tracking-[0.12em] uppercase block mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (formError) setFormError("");
                    }}
                    placeholder="e.g. Harsh Chaubey"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-[#6E5D53] tracking-[0.12em] uppercase block mb-1">
                    Phone Number *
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
                      placeholder="10-digit number"
                      maxLength={10}
                      className={`${inputClass} rounded-l-none`}
                    />
                  </div>
                </div>

                {/* Per-hoodie optional backside print */}
                <div className="pt-2 border-t border-[#E2D6C3]/80 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-[11px] font-bold text-[#6E5D53] tracking-[0.12em] uppercase">
                      {unitSlots.length > 1
                        ? "Backside name print per hoodie (Optional)"
                        : "Print custom text on backside? (Optional)"}
                    </label>
                    <span className="text-[10px] font-semibold text-[#781215] shrink-0">
                      +₹100 / hoodie
                    </span>
                  </div>

                  {unitSlots.map((slot) => (
                    <div
                      key={slot.slotKey}
                      className="rounded-xl bg-[#FAF6EE] border border-[#E2D6C3] p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#1E1614]">
                          {unitSlots.length > 1
                            ? `${slot.ordinalLabel} (Size ${slot.item.size})`
                            : `Custom Back Print (Size ${slot.item.size})`}
                        </span>
                        <div className="inline-flex rounded-lg border border-[#E2D6C3] bg-white p-0.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSlotChoices((prev) => ({ ...prev, [slot.slotKey]: "no" }));
                              if (formError) setFormError("");
                            }}
                            className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
                              !slot.wantsCustom
                                ? "bg-[#1E1614] text-[#FAF6EE]"
                                : "text-[#6E5D53] hover:text-[#1E1614]"
                            }`}
                          >
                            No
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSlotChoices((prev) => ({ ...prev, [slot.slotKey]: "yes" }));
                              if (formError) setFormError("");
                            }}
                            className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
                              slot.wantsCustom
                                ? "bg-[#781215] text-[#FAF6EE]"
                                : "text-[#6E5D53] hover:text-[#781215]"
                            }`}
                          >
                            Yes (+₹100)
                          </button>
                        </div>
                      </div>

                      {slot.wantsCustom && (
                        <div className="animate-fade-in">
                          <input
                            type="text"
                            maxLength={20}
                            value={slot.customText}
                            onChange={(e) => {
                              const val = e.target.value;
                              setSlotTexts((prev) => ({ ...prev, [slot.slotKey]: val }));
                              if (formError) setFormError("");
                            }}
                            placeholder={
                              unitSlots.length > 1
                                ? `What text do you want on ${slot.ordinalLabel}?`
                                : "What text do you want? (e.g. MANAS)"
                            }
                            className="w-full bg-white border border-[#D4C5B2] rounded-xl px-3 py-2 text-xs text-[#1E1614] uppercase tracking-wider font-bold placeholder:normal-case placeholder:tracking-normal placeholder:font-normal placeholder:text-[#A49486] focus:border-[#781215] outline-none"
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Step 3: CR Code & Bundle Discounts */}
              <div className="bg-white border border-[#E2D6C3] rounded-2xl p-4 space-y-2.5 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#781215]">
                    Discounts &amp; CR Code
                  </p>
                  <span className="text-[10px] font-semibold text-[#6E5D53]">
                    Min ₹1,049 / hoodie
                  </span>
                </div>

                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Ticket
                      size={13}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-[#781215] pointer-events-none"
                    />
                    <input
                      type="text"
                      disabled={!referralEligible}
                      value={couponInput}
                      onChange={(e) => {
                        const nextVal = e.target.value;
                        setCouponInput(nextVal);
                        if (nextVal.trim().toUpperCase() !== appliedCoupon) {
                          setAppliedCoupon("");
                        }
                        if (couponFeedback) setCouponFeedback(null);
                      }}
                      placeholder={
                        referralEligible
                          ? "Enter CR code"
                          : "CR code applies to 1–2 hoodies only"
                      }
                      autoCapitalize="characters"
                      autoCorrect="off"
                      spellCheck={false}
                      className="w-full bg-[#FAF6EE] disabled:opacity-60 border border-[#E2D6C3] rounded-xl pl-8 pr-3 py-2 text-xs text-[#1E1614] tracking-wider placeholder:tracking-normal placeholder:text-[#A49486] focus:border-[#781215] outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={checkingCoupon || !referralEligible || !couponInput.trim()}
                    onClick={() => void handleApplyCoupon()}
                    className="px-4 py-2 bg-[#FAF6EE] hover:bg-[#F3ECE0] disabled:opacity-50 border border-[#E2D6C3] rounded-xl text-xs font-bold text-[#781215] transition-colors cursor-pointer"
                  >
                    {checkingCoupon ? "..." : "Apply"}
                  </button>
                </div>

                {!referralEligible ? (
                  <p className="text-[11px] text-emerald-700 font-medium">
                    ✓ Bundle deal active for {totalItems} hoodies! (CR ₹50 discount applies only on 1–2 hoodies.)
                  </p>
                ) : couponFeedback ? (
                  <p
                    className={`text-[11px] font-semibold ${
                      couponFeedback.ok ? "text-emerald-700" : "text-[#781215]"
                    }`}
                  >
                    {couponFeedback.text}
                  </p>
                ) : (
                  <p className="text-[11px] text-[#6E5D53]">
                    Have a CR code? Get ₹50 off with CR code!
                  </p>
                )}

                <div className="space-y-1.5 pt-2 border-t border-[#E2D6C3] text-xs">
                  <div className="flex items-center justify-between text-[#6E5D53]">
                    <span>
                      Subtotal ({totalItems} {totalItems === 1 ? "hoodie" : "hoodies"}
                      {customCount > 0 ? ` • ${customCount} custom print` : ""})
                    </span>
                    <span>₹{computedSubtotal.toLocaleString("en-IN")}</span>
                  </div>
                  {bulkDiscount > 0 && (
                    <div className="flex items-center justify-between text-emerald-700 font-semibold">
                      <span>
                        {totalItems >= 5
                          ? `Buy 5+ Bundle (₹${bulkPerUnit} tier, min ₹1,049/ea)`
                          : `Buy 3–4 Bundle (₹${bulkPerUnit} off/hoodie)`}
                      </span>
                      <span>-₹{bulkDiscount.toLocaleString("en-IN")}</span>
                    </div>
                  )}
                  {couponDiscount > 0 && (
                    <div className="flex items-center justify-between text-emerald-700 font-semibold">
                      <span>CR Code ({appliedCoupon})</span>
                      <span>-₹{couponDiscount.toLocaleString("en-IN")}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between pt-1.5 border-t border-[#E2D6C3]">
                    <span className="text-xs font-bold tracking-[0.14em] uppercase text-[#1E1614]">
                      Total Payable
                    </span>
                    <span className="font-serif text-2xl font-bold text-[#781215]">
                      ₹{finalPrice.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              </div>

              {formError && (
                <p className="text-xs font-semibold text-[#781215] bg-[#781215]/10 border border-[#781215]/25 rounded-xl px-3.5 py-2.5">
                  {formError}
                </p>
              )}

              {outOfStock && (
                <div className="rounded-xl bg-[#1E1614] border border-[#3A2E2B] px-3.5 py-2.5 text-xs text-[#FAF6EE]">
                  Ordering is currently closed for this edition.
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || outOfStock}
                className="w-full py-3.5 rounded-full bg-[#781215] text-[#FAF6EE] font-bold text-xs tracking-[0.18em] uppercase hover:bg-[#5E0D10] disabled:bg-[#8E7F74] disabled:cursor-not-allowed transition-colors cursor-pointer shadow-md shadow-[#781215]/15"
              >
                {submitting
                  ? "Submitting Order..."
                  : `Buy Hoodie • ₹${finalPrice.toLocaleString("en-IN")}`}
              </button>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
