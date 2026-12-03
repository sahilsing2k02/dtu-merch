"use client";

import { useState } from "react";
import { ShoppingBag, Menu, X, Tag } from "lucide-react";
import { IS_STORE_OUT_OF_STOCK } from "@/data/products";
import { useCart } from "@/store/cart-context";

interface NavbarProps {
  onCartOpen: () => void;
  onSizeGuideOpen?: () => void;
}

export default function Navbar({ onCartOpen, onSizeGuideOpen }: NavbarProps) {
  const { totalItems } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#FAF6EE]/90 backdrop-blur-md border-b border-[#E2D6C3]">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-5 md:px-8 h-18">
        {/* Crest / Logo + Top-Left Bulk Offer */}
        <div className="flex items-center gap-4 min-w-0">
          <a href="#" className="flex items-center gap-3 group shrink-0">
            <img
              src="/images/dtu-logo.jpg"
              alt="DTU Hoodies Logo"
              className="w-12 h-12 rounded-xl object-cover border border-[#E2D6C3] shadow-xs group-hover:scale-105 transition-transform"
            />
            <span className="font-serif text-xl font-extrabold tracking-tight text-[#1E1614]">
              DTU <span className="text-[#781215]">MERCH</span>
            </span>
          </a>

          <div className="hidden lg:inline-flex items-center pl-4 border-l border-[#E2D6C3]">
            {IS_STORE_OUT_OF_STOCK ? (
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1E1614] text-[#FAF6EE] border border-[#3A2E2B] text-xs font-semibold whitespace-nowrap">
                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#D96B6B]/20 text-[#F6D78E] text-[10px] font-extrabold tracking-[0.12em] uppercase">
                  Out of Stock
                </span>
                <span>Currently Sold Out • Orders Paused</span>
              </span>
            ) : (
              <a
                href="#collection"
                className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#781215] to-[#5E0D10] text-[#FAF6EE] border border-[#5E0D10] text-xs font-semibold shadow-sm hover:shadow-md transition-shadow whitespace-nowrap"
              >
                <span className="inline-flex items-center gap-1 bg-[#F6D78E] text-[#1E1614] text-[10px] font-extrabold tracking-[0.12em] uppercase px-2 py-0.5 rounded-full shrink-0">
                  <Tag size={10} />
                  Group Deal
                </span>
                <span>
                  <strong className="font-bold">Buy 3:</strong>{" "}
                  <strong className="text-[#F6D78E] font-extrabold">₹100 OFF</strong>/hoodie
                </span>
                <span className="text-[#FAF6EE]/40">•</span>
                <span>
                  <strong className="font-bold">Buy 5:</strong>{" "}
                  <strong className="text-[#F6D78E] font-extrabold">₹150 OFF</strong>/hoodie
                </span>
              </a>
            )}
          </div>
        </div>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-9 text-xs font-semibold tracking-[0.16em] uppercase text-[#6E5D53]">
          <button
            onClick={onSizeGuideOpen}
            className="hover:text-[#781215] transition-colors uppercase cursor-pointer"
          >
            Size Guide
          </button>
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={onCartOpen}
            className="relative flex items-center gap-2 px-4 py-2 rounded-full bg-white hover:bg-[#FAF6EE] border border-[#E2D6C3] text-[#1E1614] transition-all cursor-pointer"
            aria-label="Open bag"
          >
            <ShoppingBag size={16} className="text-[#781215]" />
            <span className="text-xs font-semibold tracking-wider hidden sm:inline">BAG</span>
            {totalItems > 0 && (
              <span className="bg-[#781215] text-[#F7F1E8] text-[10px] font-bold min-w-5 h-5 px-1.5 rounded-full flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </button>

          {/* Mobile menu toggle */}
          <button
            className="md:hidden p-2 rounded-full hover:bg-white/60 text-[#1E1614] transition-colors"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile banner: Out of Stock notice or promotional bundle strip */}
      {IS_STORE_OUT_OF_STOCK ? (
        <div className="lg:hidden border-t border-[#3A2E2B] bg-[#1E1614] px-3.5 py-2 text-xs font-semibold text-[#FAF6EE] flex items-center justify-center gap-2">
          <span className="px-2 py-0.5 rounded-full bg-[#F6D78E] text-[#1E1614] text-[10px] font-extrabold tracking-[0.12em] uppercase">
            Out of Stock
          </span>
          <span>Orders temporarily closed</span>
        </div>
      ) : (
        <a
          href="#collection"
          className="lg:hidden border-t border-[#5E0D10]/25 bg-gradient-to-r from-[#781215] via-[#6D1013] to-[#5E0D10] px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#FAF6EE] flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1"
        >
          <span className="inline-flex items-center gap-1 bg-[#F6D78E] text-[#1E1614] text-[10px] font-extrabold tracking-[0.12em] uppercase px-2 py-0.5 rounded-full shrink-0">
            <Tag size={10} />
            Offer
          </span>
          <span>
            <strong className="font-bold">Buy 3:</strong>{" "}
            <strong className="text-[#F6D78E] font-extrabold">₹100 OFF</strong>/hoodie
          </span>
          <span className="text-[#FAF6EE]/40">•</span>
          <span>
            <strong className="font-bold">Buy 5:</strong>{" "}
            <strong className="text-[#F6D78E] font-extrabold">₹150 OFF</strong>/hoodie
          </span>
        </a>
      )}

      {/* Mobile drawer */}
      {menuOpen && (
        <nav className="md:hidden border-t border-[#E2D6C3] bg-[#F7F1E8] animate-fade-in px-5 py-3 space-y-1">
          <button
            onClick={() => {
              setMenuOpen(false);
              onSizeGuideOpen?.();
            }}
            className="block w-full text-left py-2.5 text-xs font-semibold tracking-[0.16em] uppercase text-[#6E5D53] hover:text-[#781215] transition-colors"
          >
            Size Guide
          </button>
        </nav>
      )}
    </header>
  );
}
