"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { useCart } from "@/context/CartContext";

// Same support number used on the contact / about / product pages
const WHATSAPP_NUMBER = "8801904482088";
const DEFAULT_MESSAGE = "Hi VYQEN! I need some help.";

// Round WhatsApp support button, fixed bottom-right on every page
export function WhatsAppButton() {
  const { isCartOpen, isCheckoutOpen } = useCart();
  // Product pages have a sticky buy bar at the bottom on mobile: sit above it
  const onProductPage = /^\/products\/[^/]+/.test(usePathname() ?? "");

  // Don't cover the cart drawer or the checkout form
  if (isCartOpen || isCheckoutOpen) return null;

  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(DEFAULT_MESSAGE)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      title="Chat with us on WhatsApp"
      className={`group fixed ${onProductPage ? "bottom-24 lg:bottom-6" : "bottom-4 sm:bottom-6"} right-4 sm:right-6 z-40 flex items-center`}
    >
      {/* Label slides out on hover (desktop) */}
      <span className="hidden sm:block mr-3 px-3 py-1.5 rounded-full bg-stone-900/95 text-stone-100 text-xs font-medium shadow-lg border border-stone-700/60 opacity-0 translate-x-2 pointer-events-none transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 whitespace-nowrap">
        Need help? Chat with us
      </span>

      <span className="relative flex items-center justify-center w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-[#25D366] text-white shadow-xl shadow-black/30 transition-transform duration-200 group-hover:scale-110 group-active:scale-95">
        {/* Soft pulse ring so it gets noticed */}
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-[#25D366] opacity-40 animate-ping motion-reduce:animate-none"
        />
        <svg viewBox="0 0 32 32" aria-hidden="true" className="relative w-6 h-6 sm:w-7 sm:h-7" fill="currentColor">
          <path d="M16.004 3C8.82 3 3 8.82 3 16c0 2.29.6 4.53 1.74 6.5L3 29l6.68-1.75A12.95 12.95 0 0 0 16.004 29C23.18 29 29 23.18 29 16S23.18 3 16.004 3Zm0 23.62c-2.01 0-3.98-.54-5.7-1.56l-.41-.24-3.96 1.04 1.06-3.86-.27-.4A10.6 10.6 0 0 1 5.38 16c0-5.86 4.77-10.62 10.63-10.62 5.85 0 10.61 4.76 10.61 10.62 0 5.86-4.76 10.62-10.62 10.62Zm5.83-7.95c-.32-.16-1.88-.93-2.17-1.03-.29-.11-.5-.16-.71.16-.21.32-.82 1.03-1 1.24-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.71-1.71-.98-2.34-.26-.62-.52-.53-.71-.54h-.61c-.21 0-.56.08-.85.4-.29.32-1.11 1.09-1.11 2.65 0 1.56 1.14 3.07 1.3 3.28.16.21 2.24 3.42 5.43 4.8.76.33 1.35.52 1.81.67.76.24 1.45.21 2 .13.61-.09 1.88-.77 2.14-1.51.27-.74.27-1.38.19-1.51-.08-.13-.29-.21-.61-.37Z" />
        </svg>
      </span>
    </a>
  );
}
