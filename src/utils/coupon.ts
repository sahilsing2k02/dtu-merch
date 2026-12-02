/** Matches campus coupon codes in 2XXXAX format (e.g. 23CSA7; X = 0-9 or capital A-Z). */
export const COUPON_CODE_REGEX = /^2[A-Z0-9]{3}A[A-Z0-9]$/;

/** Returns trimmed coupon only if it strictly matches 2XXXAX (numbers & capital letters), else empty string. */
export function normalizeCouponCode(raw?: string | null): string {
  const code = String(raw ?? "").trim();
  return COUPON_CODE_REGEX.test(code) ? code : "";
}

/** Verifies coupon syntax client-side, then cross-checks against backend /api/coupon allowlist. */
export async function verifyCouponWithServer(
  rawCode: string
): Promise<{ ok: boolean; code: string; error?: string }> {
  const formatted = normalizeCouponCode(rawCode);
  if (!formatted) {
    return {
      ok: false,
      code: "",
      error: "Invalid coupon code. Use e.g. 23CSA7 (numbers & capital letters only).",
    };
  }
  try {
    const res = await fetch("/api/coupon", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: formatted }),
    });
    const json = await res.json().catch(() => null);
    if (res.ok && json?.valid && typeof json.code === "string") {
      return { ok: true, code: json.code };
    }
    return { ok: false, code: "", error: "Invalid coupon code" };
  } catch {
    return { ok: false, code: "", error: "Could not verify coupon right now. Try again." };
  }
}
