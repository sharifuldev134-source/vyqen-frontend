"use client";

import React, { useState, useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/context/CartContext";
import {
  LampIcon,
  SearchIcon,
  ShoppingBagIcon,
  HeartIcon,
  MenuIcon,
  XIcon,
} from "./Icons";
import { ThemeToggle } from "./ThemeToggle";

const emptySubscribe = () => () => { };

export function Navbar() {
  const pathname = usePathname();
  const { cartCount, wishlist, setIsCartOpen, setIsSearchOpen } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Shop", href: "/products" },
    { name: "Track Order", href: "/track-order" },
    { name: "About", href: "/about" },
    { name: "Contact", href: "/contact" },
  ];
  // "Shop" stays highlighted on product detail pages too
  const isActiveLink = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      {/* Main Sticky Navbar */}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${scrolled
          ? "bg-stone-950/90 backdrop-blur-xl border-b border-stone-800/80 shadow-lg shadow-black/20 py-3"
          : "bg-stone-950/40 backdrop-blur-md border-b border-transparent py-4 sm:py-5"
          }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-2">
            {/* Mobile Menu Button */}
            <div className="flex items-center lg:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-1.5 sm:p-2 -ml-1 sm:ml-0 rounded-xl text-stone-200 hover:text-orange-400 hover:bg-stone-800/60 transition-colors"
                aria-label="Toggle Navigation"
              >
                {mobileMenuOpen ? (
                  <XIcon className="w-6 h-6" />
                ) : (
                  <MenuIcon className="w-6 h-6" />
                )}
              </button>
            </div>

            {/* Brand Logo */}
            <Link href="/" className="flex items-center gap-2 sm:gap-3 group min-w-0">
              <div className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 rounded-xl sm:rounded-2xl bg-gradient-to-tr from-orange-600 via-amber-500 to-orange-400 flex items-center justify-center text-white shadow-lg shadow-orange-600/30 group-hover:scale-105 transition-transform">
                <LampIcon className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-serif text-lg sm:text-xl tracking-[0.12em] sm:tracking-[0.2em] font-light text-stone-100 group-hover:text-orange-300 transition-colors">
                  VYQEN
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center space-x-6">
              {navLinks.map((link) => {
                const isActive = isActiveLink(link.href);
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`relative text-xs uppercase tracking-[0.18em] font-medium transition-all py-1.5 ${isActive
                      ? "text-orange-400 font-semibold"
                      : "text-stone-300 hover:text-orange-300"
                      }`}
                  >
                    {link.name}
                    {isActive && (
                      <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-orange-500 to-amber-400 rounded-full" />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Actions: Search, Wishlist, Cart */}
            <div className="flex items-center gap-0.5 sm:gap-3 shrink-0">
              {/* Light / Dark toggle */}
              <ThemeToggle />

              {/* Search Trigger */}
              <button
                onClick={() => setIsSearchOpen(true)}
                className="p-2 sm:p-2.5 rounded-full text-stone-300 hover:text-orange-300 hover:bg-stone-850 transition-colors"
                title="Search collection"
                aria-label="Search"
              >
                <SearchIcon className="w-5 h-5" />
              </button>

              {/* Wishlist Indicator */}
              <Link
                href="/wishlist"
                className="relative p-2 sm:p-2.5 rounded-full text-stone-300 hover:text-orange-300 hover:bg-stone-850 transition-colors"
                title="Wishlist"
                aria-label="Wishlist"
              >
                <HeartIcon className="w-5 h-5" />
                {mounted && wishlist.length > 0 && (
                  <span className="absolute top-0.5 right-0.5 sm:top-1.5 sm:right-1.5 w-4 h-4 rounded-full bg-orange-600 text-white text-[10px] font-bold flex items-center justify-center shadow">
                    {wishlist.length}
                  </span>
                )}
              </Link>

              {/* Cart Drawer Trigger */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative ml-1 sm:ml-0 flex items-center gap-1.5 sm:gap-2 pl-2.5 pr-2.5 sm:pl-3 sm:pr-4 py-2 rounded-full bg-gradient-to-r from-orange-600/90 to-amber-600/90 hover:from-orange-500 hover:to-amber-500 text-white text-xs font-medium tracking-wider shadow-lg shadow-orange-600/25 transition-all group cursor-pointer"
                aria-label="Shopping Bag"
              >
                <ShoppingBagIcon className="w-4 h-4 group-hover:scale-110 transition-transform" />
                <span className="hidden sm:inline">Bag</span>
                <span className="bg-stone-950/60 text-orange-200 text-[11px] font-semibold px-1.5 sm:px-2 py-0.5 rounded-full">
                  {mounted ? cartCount : 0}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Slide-down Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-stone-950 border-b border-orange-500/20 px-6 py-6 space-y-4 animate-fade-in">
            <div className="flex flex-col space-y-3">
              {navLinks.map((link) => {
                const isActive = isActiveLink(link.href);
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`text-sm uppercase tracking-widest py-2 px-3 rounded-xl transition-colors ${isActive
                      ? "bg-orange-600/20 text-orange-400 font-semibold border border-orange-500/30"
                      : "text-stone-300 hover:bg-stone-900 hover:text-orange-300"
                      }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </div>

            <div className="pt-4 border-t border-stone-800 flex items-center justify-between gap-3 text-xs text-stone-400">
              <span>Cash on Delivery • All over Bangladesh</span>
              <a
                href="https://wa.me/8801904482088"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-400 hover:text-emerald-300 font-medium shrink-0"
              >
                WhatsApp us
              </a>
            </div>
          </div>
        )}
      </header>
    </>
  );
}

