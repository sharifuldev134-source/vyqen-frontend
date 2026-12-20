"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useGetAllProductsQuery } from "@/redux/api/productApi";
import { useGetAllCategoriesQuery } from "@/redux/api/categoryApi";
import { ProductCard } from "@/components/ProductCard";
import { LampCarousel3D } from "@/components/LampCarousel3D";
import { ConsoleStandsSection } from "@/components/ConsoleStandsSection";
import {
  ArrowRightIcon,
  ShieldCheckIcon,
  TruckIcon,
  SparklesIcon,
  PhoneIcon,
} from "@/components/Icons";

const WHATSAPP_LINK = `https://wa.me/8801904482088?text=${encodeURIComponent("Hi VYQEN! Can you help me choose a lamp?")}`;

const TRUST_POINTS = [
  { icon: ShieldCheckIcon, title: "Cash on Delivery", desc: "Pay when it reaches you" },
  { icon: TruckIcon, title: "All Over Bangladesh", desc: "Dhaka 2-3 days • Outside 3-5 days" },
  { icon: SparklesIcon, title: "Handmade in Dhaka", desc: "Every piece checked by hand" },
  { icon: PhoneIcon, title: "Real Support", desc: "Talk to us on WhatsApp" },
];

export default function HomePage() {
  // Hero lamp: click to switch its backlight on / off
  const [isHeroLightOn, setIsHeroLightOn] = useState(true);

  const { data: apiProducts, isLoading: productsLoading } = useGetAllProductsQuery();
  const { data: categoriesData } = useGetAllCategoriesQuery();
  const products = useMemo(() => apiProducts ?? [], [apiProducts]);

  // Shop by category: active categories that have products, with a product photo
  const categoryTiles = useMemo(() => {
    return (categoriesData?.data ?? [])
      .filter((c) => c.isActive)
      .map((c) => {
        const inCat = products.filter((p) => p.category === c.name);
        return { name: c.name, count: inCat.length, image: inCat.find((p) => p.image)?.image };
      })
      .filter((c) => c.count > 0)
      .slice(0, 6);
  }, [categoriesData, products]);

  // Featured: lighting, in stock first, badged (NEW etc.) first
  const featured = useMemo(
    () =>
      products
        .filter((p) => !p.isGaming)
        .sort((a, b) => (a.inStock === b.inStock ? (a.badge ? 0 : 1) - (b.badge ? 0 : 1) : a.inStock ? -1 : 1))
        .slice(0, 8),
    [products]
  );

  return (
    <div className="space-y-24 sm:space-y-28 pb-24">
      {/* 1. HERO */}
      <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden pt-8 pb-14 px-4 sm:px-6 lg:px-8">
        <div
          className="absolute inset-0 pointer-events-none transition-all duration-700"
          style={{ background: isHeroLightOn ? "var(--hero-halo-on)" : "var(--hero-halo-off)" }}
        />

        <div className="relative max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <span className="inline-block text-[11px] uppercase tracking-[0.3em] text-orange-400 font-semibold">
              Handmade lamps • Dhaka
            </span>
            <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-light text-stone-100 tracking-tight leading-[1.08]">
              Warm light for <br />
              <span className="italic font-normal bg-gradient-to-r from-orange-400 via-amber-300 to-orange-500 bg-clip-text text-transparent">
                calm spaces.
              </span>
            </h1>

            <p className="text-stone-300 text-sm sm:text-base lg:text-lg max-w-lg font-light leading-relaxed mx-auto lg:mx-0">
              Beautiful lamps and 3D printed desk pieces, made by hand and delivered to your door.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-1">
              <Link
                href="/products"
                className="w-full sm:w-auto px-8 py-4 rounded-full bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-medium text-sm tracking-widest uppercase shadow-xl shadow-orange-600/35 transition-all flex items-center justify-center gap-2 group"
              >
                Shop Now
                <ArrowRightIcon className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/about"
                className="w-full sm:w-auto px-7 py-4 rounded-full text-stone-200 border border-stone-700 hover:border-orange-500/50 hover:text-orange-200 font-medium text-sm tracking-wider uppercase transition-colors text-center"
              >
                Our Story
              </Link>
            </div>

            <ul className="flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 pt-2 text-xs text-stone-400">
              <li className="flex items-center gap-1.5">
                <ShieldCheckIcon className="w-4 h-4 text-orange-400" /> Cash on Delivery
              </li>
              <li className="flex items-center gap-1.5">
                <TruckIcon className="w-4 h-4 text-orange-400" /> Delivery all over Bangladesh
              </li>
            </ul>
          </div>

          {/* Featured lamp: tap to switch on / off */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="relative w-full max-w-sm sm:max-w-md mx-auto">
              <div
                className={`absolute inset-[12%] rounded-full bg-amber-400/40 blur-3xl animate-pulse-warmth pointer-events-none transition-opacity duration-700 ${
                  isHeroLightOn ? "opacity-100" : "!opacity-0"
                }`}
              />
              <div className="absolute left-[18%] right-[18%] -bottom-6 h-6 rounded-[50%] animate-hero-shadow pointer-events-none [background:radial-gradient(ellipse_at_center,rgba(60,30,10,0.45),transparent_70%)]" />
              <button
                type="button"
                onClick={() => setIsHeroLightOn((on) => !on)}
                aria-pressed={isHeroLightOn}
                aria-label={isHeroLightOn ? "Turn the lamp off" : "Turn the lamp on"}
                className="relative block w-full animate-hero-float cursor-pointer rounded-[40%] focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/60"
              >
                <Image
                  src="/images/hero-deer-lamp-off.png"
                  alt=""
                  aria-hidden
                  width={936}
                  height={1000}
                  priority
                  className="w-full h-auto drop-shadow-[0_24px_30px_rgba(60,30,10,0.3)] select-none"
                  draggable={false}
                />
                <Image
                  src="/images/hero-deer-lamp.png"
                  alt="Backlit deer and mountain silhouette lamp"
                  width={936}
                  height={1000}
                  priority
                  className={`absolute inset-0 w-full h-auto select-none transition-opacity duration-700 ease-out ${
                    isHeroLightOn ? "opacity-100" : "opacity-0"
                  }`}
                  draggable={false}
                />
              </button>
            </div>
            <p className="relative mt-10 text-center text-[10px] uppercase tracking-[0.3em] text-stone-500">
              Tap the lamp to switch it {isHeroLightOn ? "off" : "on"}
            </p>
          </div>
        </div>
      </section>

      {/* 2. SHOP BY CATEGORY */}
      {categoryTiles.length > 1 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <SectionHeading eyebrow="Find your piece" title="Shop by Category" href="/products" linkLabel="All products" />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            {categoryTiles.map((c) => (
              <Link
                key={c.name}
                href={`/products?category=${encodeURIComponent(c.name)}`}
                className="group relative aspect-[4/5] rounded-2xl overflow-hidden bg-stone-900 border border-stone-800 hover:border-orange-500/50 transition-colors"
              >
                {c.image && (
                  <Image
                    src={c.image}
                    alt=""
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 16vw"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/20 to-transparent" />
                <div className="absolute bottom-0 inset-x-0 p-3 sm:p-4">
                  <p className="font-serif text-base text-white leading-tight">{c.name}</p>
                  <p className="text-[11px] text-orange-300 mt-0.5 flex items-center gap-1">
                    {c.count} {c.count === 1 ? "item" : "items"}
                    <ArrowRightIcon className="w-3 h-3 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 3. NEW ARRIVALS: interactive 3D carousel */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <LampCarousel3D />
      </section>

      {/* 4. FEATURED */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <SectionHeading eyebrow="Customer favourites" title="Featured Lamps" href="/products?dept=lighting" linkLabel="View all" />
        {productsLoading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="aspect-[4/5] rounded-3xl bg-stone-900/70 border border-stone-800 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 5. 3D PRINTED STANDS (hidden when there are none) */}
      <ConsoleStandsSection />

      {/* 6. WHY VYQEN */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {TRUST_POINTS.map((t) => (
            <div
              key={t.title}
              className="p-5 sm:p-6 rounded-3xl bg-stone-900/50 border border-stone-800 hover:border-orange-500/30 transition-colors"
            >
              <span className="w-11 h-11 rounded-2xl bg-orange-600/15 text-orange-400 flex items-center justify-center mb-4">
                <t.icon className="w-5 h-5" />
              </span>
              <h3 className="font-serif text-base text-stone-100">{t.title}</h3>
              <p className="text-xs text-stone-400 mt-1 leading-relaxed">{t.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 7. HELP BAND */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-orange-500/30 bg-gradient-to-r from-orange-950/60 via-stone-900 to-stone-950 p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-orange-600/20 blur-3xl pointer-events-none" />
          <div className="relative">
            <h2 className="font-serif text-2xl sm:text-3xl font-light text-stone-100">Not sure which lamp to pick?</h2>
            <p className="text-sm text-stone-300 mt-2 max-w-lg">
              Send us a photo of your room on WhatsApp. We&apos;ll suggest the right size and light for it.
            </p>
          </div>
          <a
            href={WHATSAPP_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="relative shrink-0 px-7 py-3.5 rounded-full bg-[#25D366] hover:brightness-110 text-white font-medium text-sm tracking-wide shadow-lg shadow-black/30 transition-all flex items-center gap-2"
          >
            <PhoneIcon className="w-4 h-4" />
            Chat on WhatsApp
          </a>
        </div>
      </section>
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  href,
  linkLabel,
}: {
  eyebrow: string;
  title: string;
  href: string;
  linkLabel: string;
}) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <span className="text-[11px] uppercase tracking-[0.25em] text-orange-400 font-semibold">{eyebrow}</span>
        <h2 className="font-serif text-3xl sm:text-4xl font-light text-stone-100 mt-1.5">{title}</h2>
      </div>
      <Link
        href={href}
        className="shrink-0 text-xs uppercase tracking-widest text-orange-400 hover:text-orange-300 font-medium inline-flex items-center gap-1.5 group"
      >
        {linkLabel}
        <ArrowRightIcon className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
      </Link>
    </div>
  );
}
