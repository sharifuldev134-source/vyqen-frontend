import React from "react";
import Link from "next/link";
import { LampIcon, MailIcon, PhoneIcon, MapPinIcon, TruckIcon } from "./Icons";
import { CurrentYear } from "./CurrentYear";

const SHOP_LINKS = [
  { label: "All Products", href: "/products" },
  { label: "Lamps", href: "/products?dept=lighting" },
  { label: "3D Printed Stands", href: "/products?dept=stands" },
  { label: "Wishlist", href: "/wishlist" },
];

const HELP_LINKS = [
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Track Order", href: "/track-order" },
];

const POLICY_LINKS = [
  { label: "Return Policy", href: "/return-policy" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms" },
];

export function Footer() {
  return (
    <footer className="bg-gradient-to-b from-stone-950 via-stone-900 to-stone-950 text-stone-300 border-t border-stone-800 pt-16 pb-24 sm:pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-10 pb-12">
          {/* Brand */}
          <div className="col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center text-white shadow-lg shadow-orange-600/30">
                <LampIcon className="w-5 h-5" />
              </div>
              <span className="font-serif text-xl tracking-[0.2em] font-light text-stone-100">VYQEN</span>
            </Link>

            <p className="text-xs text-stone-400 leading-relaxed max-w-sm">
              Handmade lamps and 3D printed desk pieces from our studio in Dhaka. Delivered all over
              Bangladesh, cash on delivery.
            </p>

            <div className="space-y-2 text-xs text-stone-400 pt-1">
              <div className="flex items-center gap-2.5">
                <MapPinIcon className="w-4 h-4 text-orange-400 shrink-0" />
                <span>60 Feet Road, Mirpur, Dhaka</span>
              </div>
              <a
                href="https://wa.me/8801904482088"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 hover:text-orange-400 transition-colors"
              >
                <PhoneIcon className="w-4 h-4 text-orange-400 shrink-0" />
                <span>+880 1904-482088 (Phone & WhatsApp)</span>
              </a>
              <a
                href="mailto:vyqen.tech@gmail.com"
                className="flex items-center gap-2.5 hover:text-orange-400 transition-colors"
              >
                <MailIcon className="w-4 h-4 text-orange-400 shrink-0" />
                <span>vyqen.tech@gmail.com</span>
              </a>
            </div>
          </div>

          {/* Shop */}
          <div>
            <h5 className="font-serif text-xs uppercase tracking-widest text-orange-400 font-semibold mb-4">Shop</h5>
            <ul className="space-y-2.5 text-xs">
              {SHOP_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-orange-300 transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help */}
          <div>
            <h5 className="font-serif text-xs uppercase tracking-widest text-orange-400 font-semibold mb-4">Help</h5>
            <ul className="space-y-2.5 text-xs">
              {HELP_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-orange-300 transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Policies */}
          <div>
            <h5 className="font-serif text-xs uppercase tracking-widest text-orange-400 font-semibold mb-4">Policies</h5>
            <ul className="space-y-2.5 text-xs">
              {POLICY_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-orange-300 transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-stone-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-500 gap-3">
          <p>&copy; <CurrentYear /> VYQEN. All rights reserved.</p>
          <p className="flex items-center gap-2">
            <TruckIcon className="w-4 h-4 text-orange-400" />
            <span>Delivery: ৳70 inside Dhaka (2-3 days) • ৳120 outside (3-5 days)</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
