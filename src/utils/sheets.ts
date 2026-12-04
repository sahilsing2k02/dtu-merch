import { verifyAllowedCoupon } from "./coupon-server";

export interface SheetOrderPayload {
  sheetType: "order";
  orderId: string;
  customerName: string;
  phone: string;
  itemsSummary: string;
  totalQty: number;
  hasCustomText: boolean;
  customText: string;
  discountSummary: string;
  couponCode?: string;
  totalAmount: number;
  timestampIst: string;
  // Legacy columns expected by the bound 1QVuh69... Reservations Google Apps Script
  reservationId?: string;
  whatsappNumber?: string;
  advanceAmount?: number;
  utr?: string;
  hoodieType?: string;
  hasCustomization?: boolean;
  customizationDetails?: string;
  balanceAmount?: number;
  orderSummary?: string;
  rollNoAndBranch?: string;
  upiAppAndPayer?: string;
}

export interface SheetConsultationPayload {
  sheetType: "consultation";
  name: string;
  phone: string;
  source: string;
  timestampIst: string;
}

export type SheetWebhookPayload = SheetOrderPayload | SheetConsultationPayload;

// Legacy compatibility interface for /api/notify-cart
export interface SheetReservationPayload {
  reservationId: string;
  customerName: string;
  whatsappNumber: string;
  advanceAmount: number;
  utr: string;
  hoodieType: string;
  hasCustomization: boolean;
  customizationDetails: string;
  balanceAmount: number;
  orderSummary: string;
  rollNoAndBranch: string;
  upiAppAndPayer: string;
  totalAmount: number;
  pickupPoint: string;
  timestampIst: string;
  couponCode?: string;
}

const PUBLIC_SHEETS_WEBHOOK_URL = (
  process.env.NEXT_PUBLIC_GOOGLE_SHEETS_WEBHOOK_URL || ""
).trim();

function parseRupeeAmount(val: unknown): number {
  const digits = String(val ?? "").replace(/[^\d]/g, "");
  return digits ? Number(digits) : 0;
}

export function sheetPayloadFromNotifyFields(
  fields: Record<string, unknown>
): SheetReservationPayload {
  const itemsOrdered = String(fields.Items_Ordered || "");
  const jerseysByProduct = String(fields.Jerseys_By_Product || "");
  const low = `${jerseysByProduct} ${itemsOrdered}`.toLowerCase();

  const types: string[] = [];
  if (low.includes("daylight") || low.includes("black") || low.includes("noir") || low.includes("27")) {
    types.push("Daylight");
  }
  if (low.includes("minimo") || low.includes("plain")) types.push("Minimo");
  if ((low.includes("classico") && !low.includes("black")) || low.includes("design-2") || low.includes("1941")) {
    types.push("Classico");
  }
  const hoodieType = types.join(" + ") || "Daylight";

  const hasCustomization =
    itemsOrdered.includes("•") && !itemsOrdered.split("|").every((p) => p.includes("• Standard"));

  const totalQty = String(fields.Total_Hoodies_Jerseys || "").trim();
  const totalAmountStr = String(fields.Total_Amount || "").trim();

  return {
    reservationId: String(fields.Reservation_ID || ""),
    customerName: String(fields.Student_Name || ""),
    whatsappNumber: String(fields.WhatsApp_Phone || "").replace(/^\+?91\s*/, "").trim(),
    advanceAmount: 0,
    utr: "",
    hoodieType,
    hasCustomization,
    customizationDetails: itemsOrdered || "No customization",
    balanceAmount: parseRupeeAmount(fields.Total_Amount),
    orderSummary: `${totalQty || "1"} total (${jerseysByProduct || hoodieType}) • ${totalAmountStr}`,
    rollNoAndBranch: `${String(fields.DTU_Roll_Number || "")} • ${String(fields.Branch_and_Year || "")}`,
    upiAppAndPayer: "",
    totalAmount: parseRupeeAmount(fields.Total_Amount),
    pickupPoint: String(fields.Pickup_Point || ""),
    timestampIst: String(fields["Timestamp (IST)"] || ""),
    couponCode: verifyAllowedCoupon(String(fields.Coupon_ID || fields.Coupon_Applied || fields.Coupon_Code || "")),
  };
}

/**
 * Direct zero-backend client POST to Google Apps Script Web App.
 * Uses text/plain to avoid CORS preflight so no Next.js API server is required.
 */
async function postDirectToAppsScript(payload: SheetWebhookPayload): Promise<{
  ok: boolean;
  configured: boolean;
}> {
  if (!PUBLIC_SHEETS_WEBHOOK_URL) {
    return { ok: true, configured: false };
  }

  try {
    const res = await fetch(PUBLIC_SHEETS_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      redirect: "follow",
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const text = await res.text();
    const json = JSON.parse(text) as { ok?: boolean; error?: string };
    if (!json?.ok) {
      throw new Error(json?.error || "Apps Script returned ok: false");
    }
    return { ok: true, configured: true };
  } catch (err) {
    console.warn("[Sheets Direct] Post error:", err);
    return { ok: false, configured: true };
  }
}

export async function submitConsultationToSheet(data: {
  name: string;
  phone: string;
  source?: string;
  timestampIst: string;
}): Promise<{ ok: boolean; configured: boolean }> {
  const payload: SheetConsultationPayload = {
    sheetType: "consultation",
    name: data.name,
    phone: data.phone,
    source: data.source || "10s Product Details Popup",
    timestampIst: data.timestampIst,
  };

  if (PUBLIC_SHEETS_WEBHOOK_URL) {
    return postDirectToAppsScript(payload);
  }

  try {
    const res = await fetch("/api/sheets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json().catch(() => null);
    return {
      ok: Boolean(res.ok && json?.success),
      configured: Boolean(json?.configured),
    };
  } catch {
    return { ok: false, configured: false };
  }
}

/** Populates both new (Orders tab) and legacy (1QVuh69... A..O) column keys in one place. */
export function buildCompleteOrderPayload(
  data: Omit<SheetOrderPayload, "sheetType">
): SheetOrderPayload {
  const customTextClean = (data.customText || "").trim();
  const discountClean = (data.discountSummary || "").trim() || "None";
  const couponClean = (data.couponCode || "").trim();
  const formattedTotal = `₹${Number(data.totalAmount || 0).toLocaleString("en-IN")}`;
  const summaryParts = [
    `${Number(data.totalQty || 1)} total (${data.itemsSummary})`,
    formattedTotal,
  ];
  if (discountClean && discountClean !== "None") {
    summaryParts.push(discountClean);
  }

  return {
    sheetType: "order",
    ...data,
    reservationId: data.reservationId || data.orderId,
    whatsappNumber: data.whatsappNumber || data.phone,
    advanceAmount: data.advanceAmount ?? 0,
    utr: data.utr ?? "",
    hoodieType: data.hoodieType || data.itemsSummary || "Daylight",
    hasCustomization: data.hasCustomization ?? data.hasCustomText,
    customizationDetails:
      data.customizationDetails ||
      (data.hasCustomText && customTextClean ? customTextClean : "No customization"),
    balanceAmount: data.balanceAmount ?? data.totalAmount,
    orderSummary: data.orderSummary || summaryParts.join(" • "),
    rollNoAndBranch:
      data.rollNoAndBranch ||
      (couponClean
        ? `CR Code: ${couponClean}`
        : discountClean !== "None"
        ? discountClean
        : "Direct Cart Checkout"),
    upiAppAndPayer: data.upiAppAndPayer || "Pay on Delivery",
  };
}

export function sheetPayloadFromBuyOrderFields(
  fields: Record<string, unknown>
): SheetOrderPayload {
  const customText = String(fields.Backside_Custom_Text || "").trim();
  const hasCustomText = Boolean(customText && customText !== "No" && customText !== "No customization");
  const discountSummary = String(fields.Discount_Applied || "None").trim();
  const crMatch = discountSummary.match(/\b(2[A-Z0-9]{3}A[A-Z0-9])\b/);

  return buildCompleteOrderPayload({
    orderId: String(fields.Order_ID || ""),
    customerName: String(fields.Customer_Name || ""),
    phone: String(fields.Phone_Number || "").replace(/^\+?91\s*/, "").trim(),
    itemsSummary: String(fields.Items_Ordered || "Daylight"),
    totalQty: Number(fields.Total_Quantity || 1),
    hasCustomText,
    customText: hasCustomText ? customText : "",
    discountSummary,
    couponCode: crMatch ? crMatch[1] : "",
    totalAmount: parseRupeeAmount(fields.Final_Total),
    timestampIst: String(fields["Timestamp (IST)"] || ""),
  });
}

export async function submitOrderToSheet(data: Omit<SheetOrderPayload, "sheetType">): Promise<{
  ok: boolean;
  configured: boolean;
}> {
  const payload = buildCompleteOrderPayload(data);

  if (PUBLIC_SHEETS_WEBHOOK_URL) {
    return postDirectToAppsScript(payload);
  }

  try {
    const res = await fetch("/api/sheets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json().catch(() => null);
    return {
      ok: Boolean(res.ok && json?.success),
      configured: Boolean(json?.configured),
    };
  } catch {
    return { ok: false, configured: false };
  }
}

export async function appendToGoogleSheet(
  payload: SheetReservationPayload | SheetWebhookPayload
) {
  const isConsultation = "sheetType" in payload && payload.sheetType === "consultation";
  const webhookUrl = (
    (isConsultation ? process.env.GOOGLE_CONSULTATION_SHEETS_WEBHOOK_URL : "") ||
    process.env.GOOGLE_SHEETS_WEBHOOK_URL ||
    process.env.NEXT_PUBLIC_GOOGLE_SHEETS_WEBHOOK_URL ||
    ""
  ).trim();
  if (!webhookUrl) {
    console.warn("[Sheets] GOOGLE_SHEETS_WEBHOOK_URL is not configured; skipping sheet append.");
    return { ok: true as const, configured: false as const };
  }

  const normalizedPayload =
    "sheetType" in payload && payload.sheetType === "order"
      ? buildCompleteOrderPayload(payload)
      : payload;

  const res = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(normalizedPayload),
    redirect: "follow",
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Webhook returned HTTP ${res.status}: ${text.slice(0, 200)}`);
  }

  const text = await res.text();
  let json: { ok?: boolean; row?: number; error?: string } | null = null;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error(`Webhook returned non-JSON response: ${text.slice(0, 120)}`);
  }

  if (!json?.ok) {
    throw new Error(json?.error || "Apps Script returned ok: false");
  }

  return { ok: true as const, configured: true as const, result: json };
}
