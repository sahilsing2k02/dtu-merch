import { NextResponse } from "next/server";
import { IS_STORE_OUT_OF_STOCK } from "@/data/products";
import {
  appendToGoogleSheet,
  type SheetReservationPayload,
  type SheetWebhookPayload,
} from "@/utils/sheets";

export type { SheetReservationPayload, SheetWebhookPayload };

export async function POST(req: Request) {
  try {
    const payload = (await req.json()) as SheetWebhookPayload | SheetReservationPayload;

    const isConsultation =
      "sheetType" in payload && payload.sheetType === "consultation";

    if (!isConsultation && IS_STORE_OUT_OF_STOCK) {
      return NextResponse.json(
        { success: false, outOfStock: true, error: "This product is currently out of stock." },
        { status: 409 }
      );
    }

    if (
      "hoodieType" in payload &&
      String(payload.hoodieType || "").trim().toLowerCase() === "classico"
    ) {
      return NextResponse.json(
        { success: false, outOfStock: true, error: "Cream Classico is currently out of stock." },
        { status: 409 }
      );
    }

    const outcome = await appendToGoogleSheet(payload);
    return NextResponse.json({
      success: true,
      configured: outcome.configured,
      ...("result" in outcome ? { result: outcome.result } : {}),
    });
  } catch (err) {
    console.error("[Sheets API error]", err);
    return NextResponse.json(
      {
        success: false,
        configured: true,
        error: err instanceof Error ? err.message : "Failed to append row to Google Sheets",
      },
      { status: 502 }
    );
  }
}
