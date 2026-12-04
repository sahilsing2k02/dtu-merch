import allowedCoupons from "@/data/coupons.json";

/** Matches campus coupon codes in 2XXXAX format (e.g. 23CSA7; X = 0-9 or capital A-Z). */
export const COUPON_CODE_REGEX = /^2[A-Z0-9]{3}A[A-Z0-9]$/;

const ALLOWED_SET = new Set(
  (allowedCoupons as string[]).map((c) => String(c).trim().toUpperCase())
);

/** Returns trimmed coupon only if it strictly matches 2XXXAX (numbers & capital letters), else empty string. */
export function normalizeCouponCode(raw?: string | null): string {
  const code = String(raw ?? "").trim().toUpperCase();
  return COUPON_CODE_REGEX.test(code) ? code : "";
}

/** Validates coupon syntax + referral allowlist client-side (zero backend required). */
export async function verifyCouponWithServer(
  rawCode: string,
  totalItems: number = 1
): Promise<{ ok: boolean; code: string; error?: string }> {
  if (totalItems >= 3) {
    return {
      ok: false,
      code: "",
      error: "CR / team referral coupons (₹50 off) only apply on 1 or 2 hoodies. Bundle discount is already active for 3+.",
    };
  }
  const formatted = normalizeCouponCode(rawCode);
  if (!formatted) {
    return {
      ok: false,
      code: "",
      error: "Invalid coupon code. Use your CR / team referral (e.g. 23CSA7).",
    };
  }
  if (ALLOWED_SET.has(formatted)) {
    return { ok: true, code: formatted };
  }
  return { ok: false, code: "", error: "Invalid referral coupon code" };
}
