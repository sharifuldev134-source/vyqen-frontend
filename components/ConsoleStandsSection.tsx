"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { PRODUCTS, Product } from "@/data/products";
import {
  GamepadIcon,
  HeadphonesIcon,
  LayersIcon,
  ShoppingBagIcon,
  EyeIcon,
  StarIcon,
  CheckIcon,
  ArrowRightIcon,
  ShieldCheckIcon,
} from "./Icons";

export function ConsoleStandsSection() {
  const { addToCart, setQuickViewProduct, formatPrice, showToast } = useCart();
  const [selectedFinishes, setSelectedFinishes] = useState<Record<string, string>>({
    "apex-ps-symbols-controller-stand": "Matte Obsidian",
    "sentinel-dual-controller-headset-tower": "Matte Obsidian",
    "nexus-minimalist-controller-cradle": "Matte Obsidian",
    "valkyrie-headset-controller-dock": "Matte Obsidian",
  });
  const [addedId, setAddedId] = useState<string | null>(null);

  // Filter stands from PRODUCTS
  const stands = PRODUCTS.filter((p) => p.category === "Console Stand");

  const handleFinishChange = (productId: string, finish: string) => {
    setSelectedFinishes((prev) => ({
      ...prev,
      [productId]: finish,
    }));
  };

  const handleAddToCart = (product: Product) => {
    const finish = selectedFinishes[product.id] || "Matte Obsidian";
    addToCart(product, 1, finish);
    showToast(`${product.name} (${finish}) added to your Atelier Bag`);
    setAddedId(product.id);
    setTimeout(() => {
      setAddedId(null);
    }, 1500);
  };

  return (
    <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Background Ambient Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 bg-gradient-to-tr from-orange-600/10 via-amber-600/5 to-purple-600/10 blur-3xl pointer-events-none rounded-full" />

      {/* Section Header */}
      <div className="relative flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-600/15 border border-orange-500/30 text-orange-400 text-[11px] font-semibold uppercase tracking-[0.2em] mb-3">
            <GamepadIcon className="w-4 h-4 text-orange-400" />
            <span>Atelier 3D Print Lab • Battlestation Series</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-light text-stone-100 leading-tight">
            Precision 3D Printed <br />
            <span className="italic font-normal bg-gradient-to-r from-orange-400 via-amber-300 to-orange-500 bg-clip-text text-transparent">
              Console & Controller Docks
            </span>
          </h2>
          <p className="text-sm text-stone-300 mt-3 font-light leading-relaxed">
            Elevate your console setup into a piece of sculpted desk architecture. Each stand is 3D printed with ultra-fine 0.16mm layers, weighted anti-slip bases, and tailored cradles protecting analog sticks and headphone pads.
          </p>
        </div>

        <Link
          href="/products?category=Console+Stand"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-orange-400 hover:text-orange-300 font-medium px-5 py-2.5 rounded-full bg-stone-900/80 border border-stone-800 hover:border-orange-500/50 transition-all shrink-0"
        >
          <span>View All 3D Stands</span>
          <ArrowRightIcon className="w-4 h-4" />
        </Link>
      </div>

      {/* Main Showcase Grid */}
      <div className="relative grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stands.map((stand) => {
          const currentFinish = selectedFinishes[stand.id] || "Matte Obsidian";
          const isJustAdded = addedId === stand.id;

          return (
            <div
              key={stand.id}
              className="group relative flex flex-col bg-stone-900/90 rounded-3xl border border-orange-500/20 overflow-hidden shadow-xl shadow-stone-950/60 hover:border-orange-500/60 hover:shadow-2xl hover:shadow-orange-950/40 transition-all duration-500"
            >
              {/* Product Visual Container */}
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-stone-950">
                <Image
                  src={stand.image}
                  alt={stand.name}
                  fill
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                />

                {/* Subtle Amber-Purple Cyber Atmosphere Glow */}
                <div className="absolute inset-0 bg-radial from-orange-500/15 via-transparent to-stone-950/60 opacity-60 group-hover:opacity-100 transition-opacity pointer-events-none" />

                {/* Top Badges */}
                <div className="absolute top-3.5 left-3.5 z-10 flex flex-col gap-1.5 items-start">
                  {stand.badge && (
                    <span className="bg-gradient-to-r from-orange-600 to-amber-600 text-white text-[10px] uppercase font-semibold tracking-widest px-3 py-1 rounded-full shadow-lg shadow-orange-950/60">
                      {stand.badge}
                    </span>
                  )}
                  <span className="bg-stone-950/80 backdrop-blur-md text-orange-300 text-[10px] uppercase font-medium tracking-wider px-2.5 py-0.5 rounded-full border border-orange-500/30">
                    3D Printed PLA+
                  </span>
                </div>

                {/* Quick View Hover Pill */}
                <div className="absolute bottom-3 inset-x-3 z-10 flex gap-2 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                  <button
                    onClick={() => setQuickViewProduct(stand)}
                    className="flex-1 py-2.5 px-3 rounded-2xl bg-stone-950/85 backdrop-blur-md hover:bg-stone-900 text-stone-200 border border-stone-700/80 text-xs font-medium tracking-wide flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <EyeIcon className="w-4 h-4 text-orange-400" />
                    <span>Quick Specs</span>
                  </button>
                  <button
                    onClick={() => handleAddToCart(stand)}
                    className={`py-2.5 px-4 rounded-2xl text-white shadow-lg text-xs font-medium flex items-center justify-center transition-all cursor-pointer ${
                      isJustAdded
                        ? "bg-emerald-600 shadow-emerald-950/50"
                        : "bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 shadow-orange-600/40"
                    }`}
                    aria-label="Add to bag"
                  >
                    {isJustAdded ? (
                      <CheckIcon className="w-4 h-4" />
                    ) : (
                      <ShoppingBagIcon className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Product Info & Specifications */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-3.5 bg-gradient-to-b from-stone-900/95 to-stone-950">
                <div>
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-orange-400 font-medium">
                    <span>{stand.designer}</span>
                    <span className="text-stone-400">{stand.dimensions}</span>
                  </div>

                  <Link href={`/products/${stand.id}`} className="block group/link mt-1.5">
                    <h3 className="font-serif text-lg font-normal text-stone-100 group-hover/link:text-orange-300 transition-colors line-clamp-1">
                      {stand.name}
                    </h3>
                  </Link>

                  <p className="text-xs text-stone-400 mt-1 line-clamp-2 leading-relaxed">
                    {stand.tagline}
                  </p>
                </div>

                {/* 3D Print Finish Colorway Selector */}
                <div className="pt-2 border-t border-stone-800/60">
                  <span className="text-[10px] uppercase tracking-wider text-stone-400 block mb-1.5">
                    Select Finish: <strong className="text-stone-200">{currentFinish}</strong>
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[
                      { name: "Matte Obsidian", color: "#1F1F23" },
                      { name: "Atelier Terracotta", color: "#EA580C" },
                      { name: "Alpine White", color: "#E5E5E5" },
                    ].map((fin) => (
                      <button
                        key={fin.name}
                        onClick={() => handleFinishChange(stand.id, fin.name)}
                        title={fin.name}
                        className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] transition-all cursor-pointer border ${
                          currentFinish === fin.name
                            ? "bg-stone-800 border-orange-500 text-stone-100 font-medium shadow-sm"
                            : "bg-stone-950/60 border-stone-800 text-stone-400 hover:text-stone-300 hover:border-stone-700"
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-stone-600 shrink-0"
                          style={{ backgroundColor: fin.color }}
                        />
                        <span className="truncate max-w-[70px]">{fin.name.split(" ")[0]}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price & Add to Cart Action */}
                <div className="pt-3 border-t border-stone-800/80 flex items-center justify-between">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="font-serif text-lg font-semibold text-amber-200">
                        {formatPrice(stand.price)}
                      </span>
                      {stand.originalPrice && (
                        <span className="text-xs text-stone-500 line-through">
                          {formatPrice(stand.originalPrice)}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 text-[11px] text-stone-400 mt-0.5">
                      <StarIcon className="w-3 h-3 text-amber-400 fill-current" />
                      <span className="text-stone-300 font-medium">{stand.rating}</span>
                      <span>({stand.reviewsCount})</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleAddToCart(stand)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-orange-600/20 hover:bg-orange-600 text-orange-300 hover:text-white border border-orange-500/40 hover:border-orange-500 text-xs font-medium tracking-wide transition-all cursor-pointer"
                  >
                    <ShoppingBagIcon className="w-3.5 h-3.5" />
                    <span>{isJustAdded ? "Added ✓" : "Order"}</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 3D Print Engineering Integrity Badges */}
      <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            icon: LayersIcon,
            title: "0.16mm Layer Precision",
            desc: "Ultra-fine layer height eliminates harsh stepping for a continuous satin-matte aesthetic.",
          },
          {
            icon: GamepadIcon,
            title: "Zero-Stress Ergonomics",
            desc: "Contoured analog stick clearance prevents stick drift and thumb pad wear.",
          },
          {
            icon: ShieldCheckIcon,
            title: "Weighted Anti-Slip Base",
            desc: "Integrated core ballast & silicone micro-pads for seamless one-handed docking.",
          },
          {
            icon: HeadphonesIcon,
            title: "Cushion Safe Arcs",
            desc: "Wide-radius headphone cradles distribute weight evenly to protect headband foams.",
          },
        ].map((feature, idx) => (
          <div
            key={idx}
            className="p-5 rounded-2xl bg-stone-950/70 border border-orange-500/20 backdrop-blur-sm flex flex-col justify-between"
          >
            <div>
              <span className="w-9 h-9 rounded-xl bg-orange-600/15 border border-orange-500/30 flex items-center justify-center text-orange-400 mb-3">
                <feature.icon className="w-4 h-4" />
              </span>
              <h4 className="font-serif text-sm font-medium text-stone-100">
                {feature.title}
              </h4>
              <p className="text-[11px] text-stone-400 mt-1 leading-relaxed">
                {feature.desc}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Bespoke 3D Commission Banner */}
      <div className="mt-8 rounded-2xl bg-gradient-to-r from-orange-950/60 via-stone-900/80 to-stone-950 border border-orange-500/30 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="w-11 h-11 rounded-2xl bg-orange-600/20 border border-orange-500/40 flex items-center justify-center text-orange-400 shrink-0">
            <GamepadIcon className="w-6 h-6" />
          </span>
          <div>
            <h4 className="font-serif text-base text-stone-100 font-medium">
              Need a Custom Gamertag Engraved or Bespoke Colorway?
            </h4>
            <p className="text-xs text-stone-400 mt-0.5">
              Our 3D print lab can emboss custom gamertags, team logos, and dual-extrusion neon tones upon request.
            </p>
          </div>
        </div>

        <Link
          href="/contact"
          className="px-5 py-2.5 rounded-full bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-medium text-xs tracking-wider uppercase transition-all shadow-md shadow-orange-600/30 shrink-0"
        >
          Commission Custom Stand &rarr;
        </Link>
      </div>
    </section>
  );
}
