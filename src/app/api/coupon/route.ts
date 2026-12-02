import { NextResponse } from "next/server";
import { verifyAllowedCoupon } from "@/utils/coupon-server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const code = verifyAllowedCoupon(typeof body?.code === "string" ? body.code : "");
    if (!code) {
      return NextResponse.json({ valid: false });
    }
    return NextResponse.json({ valid: true, code });
  } catch {
    return NextResponse.json({ valid: false }, { status: 400 });
  }
}
