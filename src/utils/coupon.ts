/** Matches campus coupon codes in 2XXXAX format (e.g. 2K24A1). */
export const COUPON_CODE_REGEX = /^2[A-Z0-9]{3}A[A-Z0-9]$/;

/** Returns trimmed uppercase coupon if it matches 2XXXAX, otherwise empty string. */
export function normalizeCouponCode(raw?: string | null): string {
  const code = String(raw ?? "").trim().toUpperCase();
  return COUPON_CODE_REGEX.test(code) ? code : "";
}
