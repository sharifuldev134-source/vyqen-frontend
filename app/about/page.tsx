"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  SparklesIcon,
  ArrowRightIcon,
  CheckIcon,
  GamepadIcon,
  LampIcon,
  LayersIcon,
  ShieldCheckIcon,
  HeadphonesIcon,
} from "@/components/Icons";

export default function AboutPage() {
  return (
    <div className="space-y-24 py-12">
      {/* 1. HERO SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-stone-950 via-orange-950/50 to-stone-950 border border-orange-500/30 p-8 sm:p-20 text-center">
          <div className="relative z-10 max-w-3xl mx-auto space-y-5">
            <span className="text-xs uppercase tracking-[0.3em] text-orange-400 font-semibold inline-flex items-center gap-2">
              <SparklesIcon className="w-4 h-4 text-amber-400" />
              <span>The Vyqen Atelier Dossier</span>
            </span>

            <h1 className="font-serif text-4xl sm:text-6xl font-light text-stone-100 leading-tight">
              Artisanal Lighting & <br />
              <span className="italic font-normal bg-gradient-to-r from-orange-400 via-amber-300 to-orange-500 bg-clip-text text-transparent">
                Precision 3D Printed Desk Architecture.
              </span>
            </h1>

            <p className="text-stone-300 text-sm sm:text-base font-light leading-relaxed max-w-2xl mx-auto">
              Vyqen brings serene amber warmth to living interiors and sculptural, weighted order to modern battlestations. We craft handcrafted circadian luminaires alongside custom 3D printed console docks, controller cradles, and headset towers.
            </p>

            <div className="pt-4 flex items-center justify-center gap-3 flex-wrap">
              <Link
                href="/products"
                className="px-6 py-2.5 rounded-full bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-medium text-xs tracking-wider uppercase transition-all shadow-lg shadow-orange-600/30"
              >
                Browse All Creations
              </Link>
              <Link
                href="/products?category=Console+Stand"
                className="px-6 py-2.5 rounded-full bg-stone-900 hover:bg-stone-850 text-stone-200 border border-stone-800 hover:border-orange-500/40 font-medium text-xs tracking-wider uppercase transition-all"
              >
                3D Printed Stands
              </Link>
            </div>
          </div>

          {/* Ambient Glow */}
          <div className="absolute inset-0 bg-radial from-orange-500/15 via-transparent to-transparent pointer-events-none" />
        </div>
      </section>

      {/* 2. DUAL PILLARS: WHAT WE MAKE & SELL */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs uppercase tracking-[0.25em] text-orange-400 font-semibold">
            What We Create
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-light text-stone-100 mt-2">
            Two Craft Disciplines Under One Roof
          </h2>
          <p className="text-sm text-stone-300 mt-3 font-light leading-relaxed">
            From atmospheric bedtime sanctuaries to ultra-clean gaming workstations, our products are built with intentional geometry, tactile materials, and everyday durability.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Pillar 1: Architectural Lighting */}
          <div className="bg-gradient-to-br from-stone-900/90 to-stone-950 p-8 sm:p-10 rounded-3xl border border-orange-500/30 shadow-2xl flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-orange-600/15 border border-orange-500/30 flex items-center justify-center text-orange-400">
                <LampIcon className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs uppercase tracking-widest text-orange-400 font-semibold">
                  Department I
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl text-stone-100 font-light mt-1">
                  Architectural Lighting Luminaires
                </h3>
              </div>
              <p className="text-sm text-stone-300 font-light leading-relaxed">
                Handcrafted lighting sculptures tuned specifically between 2200K (Candlelight) and 2700K (Sunset warmth) to calm the evening nervous system and cast organic shadows.
              </p>

              <div className="space-y-2.5 pt-2">
                {[
                  "Table Lamps: Solis, Ember & Arc reading luminaires with capacitive brass touch-dimming.",
                  "Pendant Chandeliers: Aurora & Halo mouth-blown optic glass suspensions for dining & salons.",
                  "Sculptural Floor Arcs: Minimalist cantilevered floor columns for reading corners.",
                  "Cordless Ambient Art: Portable low-fired terracotta lanterns for bedside and terraces.",
                ].map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs text-stone-300">
                    <span className="w-4 h-4 rounded-full bg-orange-600/20 text-orange-400 flex items-center justify-center shrink-0 mt-0.5">
                      <CheckIcon className="w-2.5 h-2.5" />
                    </span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-stone-800">
              <Link
                href="/products?category=Table+Lamp"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-orange-400 hover:text-orange-300 font-medium"
              >
                <span>View Lighting Collection</span>
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Pillar 2: 3D Printed Console & Gaming Stands */}
          <div className="bg-gradient-to-br from-stone-900/90 to-stone-950 p-8 sm:p-10 rounded-3xl border border-orange-500/30 shadow-2xl flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-orange-600/15 border border-orange-500/30 flex items-center justify-center text-orange-400">
                <GamepadIcon className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs uppercase tracking-widest text-orange-400 font-semibold">
                  Department II
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl text-stone-100 font-light mt-1">
                  3D Printed Console & Controller Stands
                </h3>
              </div>
              <p className="text-sm text-stone-300 font-light leading-relaxed">
                Sculptural desk organization engineered in high-density bio-polymers. Custom-contoured for modern gamepads and audiophile headsets with weighted anti-slip bases.
              </p>

              <div className="space-y-2.5 pt-2">
                {[
                  "PlayStation Iconic Stands: Sculpted □ △ ✕ ○ geometric docks engineered for PS5 DualSense & PS4 controllers.",
                  "Dual Controller & Headset Towers: 2-in-1 multi-tier towers organizing 2 gamepads and an over-ear headset simultaneously.",
                  "Universal Minimalist Arcs: Floating low-center-of-gravity cradles fitting PS5, Xbox Series X/S, and Switch Pro.",
                  "Cable Routing Guides: Integrated rear wire passages for discrete, tangle-free controller charging.",
                ].map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs text-stone-300">
                    <span className="w-4 h-4 rounded-full bg-orange-600/20 text-orange-400 flex items-center justify-center shrink-0 mt-0.5">
                      <CheckIcon className="w-2.5 h-2.5" />
                    </span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-stone-800">
              <Link
                href="/products?category=Console+Stand"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-orange-400 hover:text-orange-300 font-medium"
              >
                <span>View 3D Printed Stand Lineup</span>
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. 3D PRINT LAB: ENGINEERING & PRINT INTEGRITY */}
      <section className="bg-stone-900/60 border-y border-orange-500/20 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs uppercase tracking-[0.25em] text-orange-400 font-semibold">
              Atelier 3D Print Standards
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-stone-100 mt-2">
              How We Engineer Every 3D Stand
            </h2>
            <p className="text-sm text-stone-300 mt-3 font-light leading-relaxed">
              We don&apos;t produce flimsy plastic trinkets. Every console dock and headphone tower is engineered with industrial tolerances, tailored curves, and anti-slip balance.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: LayersIcon,
                title: "0.16mm Layer Precision",
                desc: "High-resolution micro-layers eliminate harsh 3D print stepping, delivering a tactile satin-matte finish.",
              },
              {
                icon: GamepadIcon,
                title: "Zero Stick Compression",
                desc: "Recessed analog cradle contours eliminate pressure on thumbsticks and triggers, preventing joystick drift.",
              },
              {
                icon: ShieldCheckIcon,
                title: "Weighted Anti-Slip Base",
                desc: "Internal core ballast combined with silicone micro-pads ensures stable, one-handed controller docking.",
              },
              {
                icon: HeadphonesIcon,
                title: "Cushion Safe Headset Arcs",
                desc: "Wide-radius curved headrests distribute weight evenly across headbands without denting memory foam cushions.",
              },
            ].map((feature, idx) => (
              <div
                key={idx}
                className="bg-stone-950/80 p-6 sm:p-8 rounded-3xl border border-orange-500/20 shadow-xl flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-orange-600/15 border border-orange-500/30 flex items-center justify-center text-orange-400 mb-4">
                    <feature.icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif text-base sm:text-lg text-stone-100 font-medium mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-xs text-stone-400 leading-relaxed font-light">
                    {feature.desc}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-stone-800 flex items-center gap-1.5 text-[11px] text-orange-400">
                  <CheckIcon className="w-3.5 h-3.5" /> High-Density PLA+ Standard
                </div>
              </div>
            ))}
          </div>

          {/* Colorway & Finish Highlights */}
          <div className="mt-12 bg-stone-950/90 rounded-2xl p-6 sm:p-8 border border-orange-500/30 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-1 text-center md:text-left">
              <h4 className="font-serif text-base sm:text-lg text-stone-100 font-medium">
                Available In Three Curated 3D Print Finishes
              </h4>
              <p className="text-xs text-stone-400">
                Choose between <strong>Matte Obsidian Black</strong>, <strong>Atelier Terracotta Orange</strong>, and <strong>Alpine White</strong> on any stand model.
              </p>
            </div>

            <div className="flex items-center gap-3">
              {[
                { name: "Matte Obsidian", color: "#1F1F23" },
                { name: "Atelier Terracotta", color: "#EA580C" },
                { name: "Alpine White", color: "#E5E5E5" },
              ].map((c) => (
                <div key={c.name} className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-stone-900 border border-stone-800 text-xs text-stone-300">
                  <span className="w-3 h-3 rounded-full border border-stone-600" style={{ backgroundColor: c.color }} />
                  <span>{c.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. THE LIGHTING PHILOSOPHY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="relative aspect-[4/5] rounded-3xl overflow-hidden bg-stone-900 border border-orange-500/20 shadow-2xl">
            <Image
              src="https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=1000&q=80"
              alt="Atelier Molten Glass"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 600px"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 p-4 rounded-2xl bg-stone-950/80 backdrop-blur-md border border-orange-500/30 text-xs">
              <span className="text-orange-400 block font-semibold mb-0.5">Atelier Craft Note</span>
              <p className="text-stone-300">
                Optic crystal and solid brushed brass billets shaped to diffuse warm golden luminescence across Bangladeshi residences.
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <span className="text-xs uppercase tracking-[0.25em] text-orange-400 font-semibold">
              The Lighting Philosophy
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-stone-100 leading-snug">
              Why We Chose Warm Sunset Amber & Terracotta
            </h2>
            <p className="text-sm text-stone-300 font-light leading-relaxed">
              Cold white 5000K fluorescent lighting creates subconscious visual fatigue. Our lamps are calibrated between 2200K (Candlelight) and 2700K (Sunset warmth) to transition your mind into peaceful restoration.
            </p>
            <p className="text-sm text-stone-300 font-light leading-relaxed">
              Each piece honors high 95+ CRI natural color rendering, ensuring wood grains, fabrics, and interior textures look rich and uncompromised.
            </p>

            <div className="grid grid-cols-2 gap-4 pt-4">
              <div className="p-4 rounded-2xl bg-stone-900/80 border border-orange-500/20">
                <span className="font-serif text-2xl font-light text-amber-300">2200K</span>
                <p className="text-xs text-stone-400 mt-1">
                  Candlelight warmth for deep bedtime relaxation
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-stone-900/80 border border-orange-500/20">
                <span className="font-serif text-2xl font-light text-amber-300">95+ CRI</span>
                <p className="text-xs text-stone-400 mt-1">
                  Color rendering index that honors natural wood & marble
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. ATELIER COMMISSIONS & INQUIRY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-orange-950 via-stone-900 to-amber-950 border border-orange-500/30 p-8 sm:p-14 text-center">
          <div className="relative z-10 max-w-2xl mx-auto space-y-4">
            <span className="text-xs uppercase tracking-[0.25em] text-orange-400 font-semibold">
              Custom Orders & 3D Commissions
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-stone-100">
              Have a Specific Space or Custom 3D Idea?
            </h2>
            <p className="text-xs sm:text-sm text-stone-300 font-light max-w-xl mx-auto leading-relaxed">
              We emboss custom gamer handles on console docks and tailor architectural lighting arrays. Delivery available across Dhaka (60 ৳) and all districts outside Dhaka (120 ৳).
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/products"
                className="px-8 py-3 rounded-full bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-medium text-xs uppercase tracking-widest shadow-lg shadow-orange-600/30 transition-all"
              >
                Explore Collection
              </Link>
              <Link
                href="/contact"
                className="px-8 py-3 rounded-full bg-stone-900/80 hover:bg-stone-850 text-stone-200 border border-stone-700 font-medium text-xs uppercase tracking-widest transition-colors flex items-center gap-1.5"
              >
                <span>Request Custom Commission</span>
                <ArrowRightIcon className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
