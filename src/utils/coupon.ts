/** Matches campus coupon codes in 2XXXAX format (X = 0-9 or capital A-Z). */
export const COUPON_CODE_REGEX = /^2[A-Z0-9]{3}A[A-Z0-9]$/;

/** Returns trimmed coupon only if it strictly matches 2XXXAX (numbers & capital letters), else empty string. */
export function normalizeCouponCode(raw?: string | null): string {
  const code = String(raw ?? "").trim();
  return COUPON_CODE_REGEX.test(code) ? code : "";
}
