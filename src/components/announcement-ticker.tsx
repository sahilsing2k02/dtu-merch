"use client";

import { IS_STORE_OUT_OF_STOCK } from "@/data/products";

export default function AnnouncementTicker() {
  const text = IS_STORE_OUT_OF_STOCK
    ? "CURRENTLY OUT OF STOCK  •  ORDERS TEMPORARILY CLOSED  •  DTU OFFICIAL COLLEGIATE DROP  •  400 GSM OFF-WHITE & OXBLOOD FLEECE  •  "
    : "DTU OFFICIAL COLLEGIATE DROP  •  400 GSM OFF-WHITE & OXBLOOD FLEECE  •  FOR ALL DTUITES  •  FREE CAMPUS PICK-UP  •  PAY REST AT DELIVERY  •  ";

  return (
    <div className="bg-[#781215] text-[#FAF6EE] text-[11px] font-medium tracking-[0.22em] uppercase overflow-hidden whitespace-nowrap select-none border-b border-[#5E0D10]">
      <div className="animate-marquee inline-block py-2.5">
        <span>{text}{text}{text}{text}</span>
      </div>
    </div>
  );
}
