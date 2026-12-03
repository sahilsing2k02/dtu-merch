"use client";

import { useState } from "react";
import { X, Minus, Plus, Trash2, MessageCircle, ShoppingBag, Ticket } from "lucide-react";
import { IS_STORE_OUT_OF_STOCK, isProductInStock } from "@/data/products";
import { useCart, calculateCheckoutTotals } from "@/store/cart-context";
import { normalizeCouponCode, verifyCouponWithServer } from "@/utils/coupon";
import { sendEmailNotification } from "@/utils/notify";
import { useOfferCountdown } from "@/utils/offer-timer";
import ReservationForm from "./reservation-form";

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function CartDrawer({ open, onClose }: Props) {
  const { items, updateQty, removeItem, totalItems } = useCart();
  const outOfStock = IS_STORE_OUT_OF_STOCK || items.some((i) => !isProductInStock(i.productId));
  const countdown = useOfferCountdown();
  const offerExpired = Boolean(countdown?.expired);
  const [showForm, setShowForm] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [checkingCoupon, setCheckingCoupon] = useState(false);
  const [couponFeedback, setCouponFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  if (!open) return null;

  const WHATSAPP_NUM = "919625609307";

  const {
    subtotal: computedSubtotal,
    couponDiscount,
    bulkPerUnit,
    bulkDiscount,
    finalTotal: finalPrice,
    advancePayable,
    balanceAmount: balanceOnPickup,
  } = calculateCheckoutTotals(items, Boolean(appliedCoupon));

  const verifyCouponWithBackend = async (rawCode: string) => {
    setCheckingCoupon(true);
    try {
      return await verifyCouponWithServer(rawCode);
    } finally {
      setCheckingCoupon(false);
    }
  };

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await verifyCouponWithBackend(couponInput);
    if (!res.ok) {
      setAppliedCoupon("");
      setCouponFeedback({ ok: false, text: res.error || "Invalid coupon code" });
      return;
    }
    setCouponInput(res.code);
    setAppliedCoupon(res.code);
    setCouponFeedback({ ok: true, text: `✓ Coupon ${res.code} applied (-₹100 off)` });
  };

  const handleReserveClick = async () => {
    if (outOfStock) return;
    if (!appliedCoupon && !couponFeedback && normalizeCouponCode(couponInput)) {
      const res = await verifyCouponWithBackend(couponInput);
      if (!res.ok) {
        setCouponFeedback({ ok: false, text: res.error || "Invalid coupon code" });
        return;
      }
      setCouponInput(res.code);
      setAppliedCoupon(res.code);
      setCouponFeedback({ ok: true, text: `✓ Coupon ${res.code} applied (-₹100 off)` });
    }
    setShowForm(true);
  };

  const buildWhatsAppOrder = () => {
    const lines = items.map(
      (i) =>
        `• ${i.name} (${i.color}, ${i.size}) × ${i.qty} — ₹${(
          i.price * i.qty
        ).toLocaleString("en-IN")}`
    );
    const bulkLine = bulkDiscount > 0 ? `\n🎉 *Bundle Discount (${totalItems} hoodies, -₹${bulkPerUnit}/ea): -₹${bulkDiscount.toLocaleString("en-IN")}*` : "";
    const couponLine = couponDiscount > 0 ? `\n🎟️ *Coupon (${appliedCoupon}): -₹${couponDiscount.toLocaleString("en-IN")}*` : "";
    const msg = `🛒 *DTU Merch Order*\n\n${lines.join(
      "\n"
    )}${bulkLine}${couponLine}\n\n*Final Total: ₹${finalPrice.toLocaleString(
      "en-IN"
    )}*\n\nPlease confirm my reservation!`;
    return `https://wa.me/${WHATSAPP_NUM}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-[#1E1614]/55 backdrop-blur-xs animate-fade-in"
        onClick={onClose}
      />

      <div className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-[#FAF6EE] border-l border-[#E2D6C3] shadow-2xl animate-slide-in-right flex flex-col">
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#E2D6C3] bg-white/70">
          <div className="flex items-center gap-2.5">
            <ShoppingBag size={18} className="text-[#781215]" />
            <h2 className="font-serif font-bold text-2xl text-[#1E1614]">
              Your Bag <span className="text-[#781215]">({totalItems})</span>
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[#F3ECE0] text-[#1E1614] transition-colors cursor-pointer"
            aria-label="Close cart"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-[#F3ECE0] border border-[#E2D6C3] flex items-center justify-center text-[#781215]">
                <ShoppingBag size={22} />
              </div>
              <p className="font-serif text-xl font-bold text-[#1E1614] mb-1">
                {IS_STORE_OUT_OF_STOCK ? "Currently Out of Stock" : "Your bag is empty"}
              </p>
              <p className="text-[#6E5D53] text-xs mb-5">
                {IS_STORE_OUT_OF_STOCK
                  ? "Classico Edition is sold out. Ordering is temporarily closed."
                  : "Explore the Off-White DTU '41 hoodie."}
              </p>
              <button
                onClick={onClose}
                className="px-6 py-2.5 rounded-full bg-[#781215] text-[#FAF6EE] text-xs font-bold tracking-[0.16em] uppercase hover:bg-[#5E0D10] transition-colors cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.color}-${item.size}`}
                  className="flex gap-4 bg-white rounded-2xl border border-[#E2D6C3] p-4 shadow-xs"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-serif font-bold text-base text-[#1E1614] truncate">
                        {item.name}
                      </h4>
                      {(outOfStock || !isProductInStock(item.productId)) && (
                        <span className="px-2 py-0.5 rounded-full bg-[#1E1614] text-[#F6D78E] text-[9px] font-bold tracking-[0.12em] uppercase shrink-0">
                          Out of Stock
                        </span>
                      )}
                    </div>
                    <p className="text-[#6E5D53] text-xs mt-0.5">
                      {item.color} · Size {item.size}
                    </p>
                    <p className="font-bold text-sm text-[#781215] mt-2">
                      ₹{(item.price * item.qty).toLocaleString("en-IN")}
                    </p>
                  </div>

                  <div className="flex flex-col items-end justify-between">
                    <button
                      onClick={() =>
                        removeItem(item.productId, item.color, item.size)
                      }
                      className="text-[#9B8B7E] hover:text-[#781215] transition-colors cursor-pointer p-1"
                      aria-label="Remove"
                    >
                      <Trash2 size={14} />
                    </button>
                    <div className="flex items-center border border-[#E2D6C3] rounded-full bg-[#FAF6EE]">
                      <button
                        onClick={() =>
                          updateQty(
                            item.productId,
                            item.color,
                            item.size,
                            item.qty - 1
                          )
                        }
                        className="p-1.5 hover:text-[#781215] transition-colors cursor-pointer"
                        aria-label="Decrease"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="px-2.5 text-xs font-bold text-[#1E1614]">
                        {item.qty}
                      </span>
                      <button
                        onClick={() =>
                          updateQty(
                            item.productId,
                            item.color,
                            item.size,
                            item.qty + 1
                          )
                        }
                        className="p-1.5 hover:text-[#781215] transition-colors cursor-pointer"
                        aria-label="Increase"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#E2D6C3] bg-white px-6 py-5 space-y-3">
            {/* Coupon code input */}
            <form onSubmit={handleApplyCoupon} className="space-y-1.5">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Ticket
                    size={13}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#781215] pointer-events-none"
                  />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => {
                      const nextVal = e.target.value;
                      setCouponInput(nextVal);
                      if (nextVal.trim() !== appliedCoupon) {
                        setAppliedCoupon("");
                      }
                      if (couponFeedback) setCouponFeedback(null);
                    }}
                    placeholder="Coupon code (e.g. 23CSA7)"
                    autoCapitalize="characters"
                    autoCorrect="off"
                    spellCheck={false}
                    className="w-full bg-[#FAF6EE] border border-[#E2D6C3] rounded-xl pl-8 pr-3 py-1.5 text-xs text-[#1E1614] tracking-wider placeholder:tracking-normal placeholder:text-[#A49486] focus:border-[#781215] outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={checkingCoupon}
                  className="px-4 py-1.5 bg-[#FAF6EE] hover:bg-[#F3ECE0] disabled:opacity-60 border border-[#E2D6C3] rounded-xl text-xs font-bold text-[#781215] transition-colors cursor-pointer"
                >
                  {checkingCoupon ? "..." : "Apply"}
                </button>
              </div>
              {couponFeedback ? (
                <p
                  className={`text-[11px] font-semibold ${
                    couponFeedback.ok ? "text-emerald-700" : "text-[#781215]"
                  }`}
                >
                  {couponFeedback.text}
                </p>
              ) : appliedCoupon ? (
                <p className="text-[11px] font-semibold text-emerald-700">
                  ✓ Coupon {appliedCoupon} applied (-₹100 off)
                </p>
              ) : null}
            </form>

            {offerExpired && (
              <p className="text-[11px] font-semibold text-[#781215]">
                Launch drop closed on 4 Dec 2026, 11:59 PM IST
              </p>
            )}

            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-xs text-[#6E5D53]">
                <span className="font-semibold uppercase tracking-[0.14em]">Subtotal (Offer)</span>
                <span>₹{computedSubtotal.toLocaleString("en-IN")}</span>
              </div>
              {bulkDiscount > 0 ? (
                <div className="flex items-center justify-between text-xs text-emerald-700 font-semibold">
                  <span>Bundle Discount (₹{bulkPerUnit} off × {totalItems})</span>
                  <span>-₹{bulkDiscount.toLocaleString("en-IN")}</span>
                </div>
              ) : (
                <p className="text-[11px] text-[#781215] font-medium">
                  {totalItems === 2
                    ? "Add 1 more hoodie to unlock ₹100 off per hoodie (Buy 5 for ₹150 off each)!"
                    : "Bundle tip: Buy 3 for ₹100 off/hoodie • Buy 5 for ₹150 off/hoodie"}
                </p>
              )}
              {couponDiscount > 0 && (
                <div className="flex items-center justify-between text-xs text-emerald-700 font-semibold">
                  <span>Coupon Discount ({appliedCoupon})</span>
                  <span>-₹{couponDiscount.toLocaleString("en-IN")}</span>
                </div>
              )}
              <div className="flex items-center justify-between pt-1 border-t border-[#E2D6C3]">
                <span className="text-xs font-bold tracking-[0.16em] uppercase text-[#1E1614]">
                  Total
                </span>
                <span className="font-serif text-2xl font-bold text-[#781215]">
                  ₹{finalPrice.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs font-semibold text-[#781215]">
                <span>Advance to Reserve Now</span>
                <span>₹{advancePayable.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-[#6E5D53]">
                <span>Rest at Delivery</span>
                <span>₹{balanceOnPickup.toLocaleString("en-IN")}</span>
              </div>
            </div>

            <p className="text-[10px] text-[#6E5D53] tracking-[0.12em] uppercase">
              Classico ₹899 advance (₹999 w/ custom name) • Rest at delivery
            </p>

            {outOfStock && (
              <div className="rounded-xl bg-[#1E1614] border border-[#3A2E2B] px-3.5 py-2.5 text-xs text-[#FAF6EE]">
                <strong className="text-[#F6D78E] uppercase tracking-wider text-[10px] block mb-0.5">
                  Out of Stock
                </strong>
                Classico Edition is currently sold out and cannot be ordered.
              </div>
            )}

            <button
              onClick={handleReserveClick}
              disabled={checkingCoupon || outOfStock}
              className="w-full py-3.5 rounded-full bg-[#781215] text-[#FAF6EE] font-bold text-xs tracking-[0.18em] uppercase hover:bg-[#5E0D10] disabled:bg-[#8E7F74] disabled:cursor-not-allowed disabled:opacity-90 transition-colors cursor-pointer shadow-md shadow-[#781215]/15"
            >
              {outOfStock ? "Out of Stock — Orders Closed" : "Reserve for Pick-up"}
            </button>

            {outOfStock ? (
              <button
                type="button"
                disabled
                className="w-full py-3 rounded-full border border-[#D4C5B2] text-[#8E7F74] font-bold text-xs tracking-[0.16em] uppercase flex items-center justify-center gap-2 cursor-not-allowed opacity-75"
              >
                <MessageCircle size={15} />
                Order via WhatsApp Unavailable
              </button>
            ) : (
              <a
                href={buildWhatsAppOrder()}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  sendEmailNotification({
                    subject: `💬 WhatsApp Order Initiated (₹${finalPrice.toLocaleString("en-IN")})`,
                    data: {
                      Event: "Order via WhatsApp Clicked",
                      Coupon_ID: appliedCoupon,
                      Coupon_Discount: couponDiscount > 0 ? `-₹${couponDiscount.toLocaleString("en-IN")}` : "₹0",
                      Bundle_Discount: bulkDiscount > 0 ? `-₹${bulkDiscount.toLocaleString("en-IN")} (₹${bulkPerUnit}/hoodie)` : "₹0",
                      Items: items.map((i) => `${i.name} (${i.color}, ${i.size}) x${i.qty} - ₹${i.price * i.qty}`).join(" | "),
                      Total_Amount: `₹${finalPrice.toLocaleString("en-IN")}`,
                    },
                  });
                }}
                className="w-full py-3 rounded-full border border-[#1E8E4E] text-[#1E8E4E] font-bold text-xs tracking-[0.16em] uppercase flex items-center justify-center gap-2 hover:bg-[#1E8E4E]/10 transition-colors"
              >
                <MessageCircle size={15} />
                Order via WhatsApp
              </a>
            )}
          </div>
        )}
      </div>

      {showForm && !outOfStock && (
        <ReservationForm
          appliedCoupon={appliedCoupon || undefined}
          onCouponChange={(nextCode) => {
            setCouponInput(nextCode);
            setAppliedCoupon(nextCode);
            setCouponFeedback(
              nextCode ? { ok: true, text: `✓ Coupon ${nextCode} applied (-₹100 off)` } : null
            );
          }}
          onClose={() => {
            setShowForm(false);
            onClose();
          }}
        />
      )}
    </>
  );
}
