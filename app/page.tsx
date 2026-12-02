"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useGetAllProductsQuery } from "@/redux/api/productApi";
import { useGetAllCategoriesQuery } from "@/redux/api/categoryApi";
import { Spinner } from "@/components/Spinner";
import { ProductCard } from "@/components/ProductCard";
import { LampCarousel3D } from "@/components/LampCarousel3D";
import { ConsoleStandsSection } from "@/components/ConsoleStandsSection";
import {
  LampIcon,
  SparklesIcon,
  ArrowRightIcon,
  ShieldCheckIcon,
} from "@/components/Icons";

export default function HomePage() {
  // Hero lamp: click to switch its backlight on / off
  const [isHeroLightOn, setIsHeroLightOn] = useState(true);

  // Filter tabs for Featured section
  const [activeTab, setActiveTab] = useState<string>("All");
  const tabsRef = useRef<HTMLDivElement>(null);
  const scrollTabs = (dir: 1 | -1) =>
    tabsRef.current?.scrollBy({ left: dir * 240, behavior: "smooth" });

  const { data: apiProducts, isLoading: productsLoading } = useGetAllProductsQuery();
  const { data: categoriesData } = useGetAllCategoriesQuery();
  const lightingTabs = [
    "All",
    "Best Sellers",
    ...(categoriesData?.data ?? []).filter((c) => c.isActive && c.type !== "gaming").map((c) => c.name),
  ];

  const filteredProducts = (apiProducts ?? [])
    .filter((p) => !p.isGaming)
    .filter((p) => {
      if (activeTab === "All") return true;
      if (activeTab === "Best Sellers") return p.badge?.toLowerCase() === "best seller";
      return p.category === activeTab;
    });

  return (
    <div className="space-y-28 pb-24">
      {/* 1. HERO SECTION WITH FEATURED LAMP */}
      <section className="relative min-h-[92vh] flex items-center justify-center overflow-hidden pt-8 pb-16 px-4 sm:px-6 lg:px-8 border-b border-orange-500/20">
        {/* Warm ambient halo behind the featured lamp */}
        <div
          className="absolute inset-0 pointer-events-none transition-all duration-700"
          style={{ background: isHeroLightOn ? "var(--hero-halo-on)" : "var(--hero-halo-off)" }}
        />

        <div className="relative max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Hero Left Content */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-light text-stone-100 tracking-tight leading-[1.08]">
              Sculpting Light, <br />
              <span className="italic font-normal bg-gradient-to-r from-orange-400 via-amber-300 to-orange-500 bg-clip-text text-transparent">
                Defining Atmosphere.
              </span>
            </h1>

            <p className="text-stone-300 text-sm sm:text-base lg:text-lg max-w-xl font-light leading-relaxed mx-auto lg:mx-0">
              Bespoke mouth-blown amber crystal and hand-spun solid brass luminaires. Crafted in limited atelier editions to infuse contemporary spaces with serene warmth.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
              <Link
                href="/products"
                className="w-full sm:w-auto px-8 py-4 rounded-full bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-medium text-sm tracking-widest uppercase shadow-xl shadow-orange-600/35 transition-all flex items-center justify-center gap-2 group cursor-pointer"
              >
                <span>Explore Lamp</span>
                <ArrowRightIcon className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/about"
                className="w-full sm:w-auto px-7 py-4 rounded-full bg-stone-900/80 hover:bg-stone-850 text-stone-200 border border-orange-500/30 font-medium text-sm tracking-wider uppercase transition-colors text-center cursor-pointer"
              >
                Atelier Craft Story
              </Link>
            </div>
          </div>

          {/* Hero Right: Featured lamp */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="relative w-full max-w-md mx-auto">
              {/* soft glow from the lit panel */}
              <div
                className={`absolute inset-[12%] rounded-full bg-amber-400/40 blur-3xl animate-pulse-warmth pointer-events-none transition-opacity duration-700 ${
                  isHeroLightOn ? "opacity-100" : "!opacity-0"
                }`}
              />
              {/* ground shadow, shrinks as the lamp rises */}
              <div className="absolute left-[18%] right-[18%] -bottom-6 h-6 rounded-[50%] animate-hero-shadow pointer-events-none [background:radial-gradient(ellipse_at_center,rgba(60,30,10,0.45),transparent_70%)]" />
              <button
                type="button"
                onClick={() => setIsHeroLightOn((on) => !on)}
                aria-pressed={isHeroLightOn}
                aria-label={isHeroLightOn ? "Turn the lamp off" : "Turn the lamp on"}
                title={isHeroLightOn ? "Turn the lamp off" : "Turn the lamp on"}
                className="relative block w-full animate-hero-float cursor-pointer rounded-[40%] focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/60"
              >
                {/* unlit lamp underneath, lit lamp fades over it */}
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

      {/* 2. CURATED CATEGORY SPOTLIGHT — 3D 7-LAMP ATELIER CAROUSEL */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <LampCarousel3D />
      </section>

      {/* 3. FEATURED MASTERPIECES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <span className="text-xs uppercase tracking-[0.25em] text-orange-400 font-semibold">
              Atelier Highlights
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-stone-100 mt-2">
              Featured Lighting Masterpieces
            </h2>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-2 min-w-0 sm:max-w-[60%]">
            <button
              onClick={() => scrollTabs(-1)}
              aria-label="Scroll categories left"
              className="shrink-0 p-2 rounded-full bg-stone-900/80 hover:bg-stone-800 text-stone-300 hover:text-orange-400 border border-stone-800 transition-colors cursor-pointer"
            >
              <ArrowRightIcon className="w-4 h-4 rotate-180" />
            </button>
          <div ref={tabsRef} className="flex items-center gap-2 overflow-x-auto scrollbar-none">
            {lightingTabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-full text-xs font-medium tracking-wider uppercase transition-all whitespace-nowrap cursor-pointer ${
                  activeTab === tab
                    ? "bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-md shadow-orange-600/30"
                    : "bg-stone-900/80 hover:bg-stone-800 text-stone-400 hover:text-stone-200 border border-stone-800"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
            <button
              onClick={() => scrollTabs(1)}
              aria-label="Scroll categories right"
              className="shrink-0 p-2 rounded-full bg-stone-900/80 hover:bg-stone-800 text-stone-300 hover:text-orange-400 border border-stone-800 transition-colors cursor-pointer"
            >
              <ArrowRightIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Product Cards Grid */}
        {productsLoading ? (
          <Spinner />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.slice(0, 8).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 3.5. 3D PRINTED CONSOLE & CONTROLLER STANDS ATELIER */}
      <ConsoleStandsSection />

      {/* 5. CRAFTSMANSHIP & MATERIALITY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="text-xs uppercase tracking-[0.25em] text-orange-400 font-semibold">
              Artisanal Integrity
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-light text-stone-100 leading-tight">
              Materials That Age <br />
              <span className="italic font-normal bg-gradient-to-r from-orange-400 to-amber-300 bg-clip-text text-transparent">
                With Dignity & Grace.
              </span>
            </h2>
            <p className="text-sm text-stone-300 leading-relaxed font-light">
              We reject fleeting plastic fixtures. Every Vyqen luminaire is created from raw elements that respond to touch, develop rich patinas, and diffuse a healthy circadian spectrum.
            </p>

            <div className="space-y-4 pt-2">
              <div className="flex gap-4">
                <span className="w-10 h-10 rounded-xl bg-orange-600/10 border border-orange-500/30 flex items-center justify-center text-orange-400 shrink-0">
                  <LampIcon className="w-5 h-5" />
                </span>
                <div>
                  <h4 className="font-serif text-base text-stone-100">Italian Mouth-Blown Glass</h4>
                  <p className="text-xs text-stone-400 mt-1">
                    Free-blown by master artisans. Subtle organic ribs and micro-air bubbles refract evening light like twilight water.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <span className="w-10 h-10 rounded-xl bg-orange-600/10 border border-orange-500/30 flex items-center justify-center text-orange-400 shrink-0">
                  <SparklesIcon className="w-5 h-5" />
                </span>
                <div>
                  <h4 className="font-serif text-base text-stone-100">Solid Spun & Brushed Brass</h4>
                  <p className="text-xs text-stone-400 mt-1">
                    Machined from solid brass billets with protective micro-lacquer that ensures warmth without unsightly oxidation.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <span className="w-10 h-10 rounded-xl bg-orange-600/10 border border-orange-500/30 flex items-center justify-center text-orange-400 shrink-0">
                  <ShieldCheckIcon className="w-5 h-5" />
                </span>
                <div>
                  <h4 className="font-serif text-base text-stone-100">Flicker-Free Warm LEDs</h4>
                  <p className="text-xs text-stone-400 mt-1">
                    Proprietary custom phosphor arrays tuned to 2200K - 2700K sunset tones with zero perceptible strobe effect.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-stone-900 border border-orange-500/40 text-orange-300 hover:text-white hover:bg-orange-600 font-medium text-xs tracking-wider uppercase transition-all"
              >
                <span>Read Full Atelier Dossier</span>
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Imagery Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="relative aspect-[3/4] rounded-3xl overflow-hidden bg-stone-900 border border-orange-500/20 shadow-xl">
              <Image
                src="https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=800&q=80"
                alt="Glass Crafting"
                fill
                className="object-cover"
                sizes="300px"
              />
            </div>
            <div className="relative aspect-[3/4] rounded-3xl overflow-hidden bg-stone-900 border border-orange-500/20 shadow-xl mt-8">
              <Image
                src="https://images.unsplash.com/photo-1540932239986-30128078f3c5?auto=format&fit=crop&w=800&q=80"
                alt="Spun Brass Metalwork"
                fill
                className="object-cover"
                sizes="300px"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
