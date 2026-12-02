// Server-only coupon allowlist verification — do not import in client components.
import validCouponList from "@/data/coupons.json";
import { normalizeCouponCode } from "./coupon";

const ALLOWED_COUPONS = new Set(
  validCouponList.map((code) => normalizeCouponCode(code)).filter(Boolean)
);

/** Returns code only if it matches 2XXXAX (digits & capital A-Z) and is registered in src/data/coupons.json. */
export function verifyAllowedCoupon(raw?: string | null): string {
  const code = normalizeCouponCode(raw);
  return code && ALLOWED_COUPONS.has(code) ? code : "";
}
