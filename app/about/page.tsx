import React from "react";
import Link from "next/link";
import {
  SunIcon,
  LayersIcon,
  MapPinIcon,
  TruckIcon,
  PhoneIcon,
  MailIcon,
  ArrowRightIcon,
} from "@/components/Icons";

const PILLARS = [
  {
    icon: SunIcon,
    title: "Warm Amber Light",
    desc: "Tuned between 2200K and 2700K for calm, glare-free evenings.",
  },
  {
    icon: LayersIcon,
    title: "Printed Layer by Layer",
    desc: "Fine 0.16mm layers for a smooth, satin-matte finish.",
  },
  {
    icon: MapPinIcon,
    title: "Made in Bangladesh",
    desc: "Designed and finished at our studio in Mirpur, Dhaka.",
  },
  {
    icon: TruckIcon,
    title: "Delivered Nationwide",
    desc: "60৳ inside Dhaka, 120৳ to every other district.",
  },
];

export default function AboutPage() {
  return (
    <div className="relative overflow-hidden">
      {/* Ambient glow */}
      <div className="absolute -top-40 -right-40 w-[520px] h-[520px] rounded-full bg-orange-600/10 blur-3xl pointer-events-none" />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-20">
        {/* 1. Intro */}
        <section className="space-y-6">
          <span className="text-xs uppercase tracking-[0.35em] text-orange-400 font-semibold">
            Our Story
          </span>
          <h1 className="font-serif text-5xl sm:text-7xl font-light text-stone-100 leading-[1.05] tracking-tight">
            About{" "}
            <span className="italic bg-gradient-to-r from-orange-400 via-amber-300 to-orange-500 bg-clip-text text-transparent">
              Vyqen
            </span>
          </h1>
          <p className="max-w-3xl text-base sm:text-lg text-stone-300 font-light leading-relaxed">
            Vyqen designs and makes warm, sculptural lamps and precision 3D-printed console &amp; controller
            stands. Every piece starts as a digital model, is printed layer by layer, then finished by hand
            and fitted with its light.
          </p>
          <div className="w-24 h-px bg-gradient-to-r from-orange-500 to-transparent" />
        </section>

        {/* 2. Pillars */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PILLARS.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="group relative rounded-2xl bg-stone-900/60 border border-stone-800 hover:border-orange-500/40 p-6 transition-colors"
            >
              <div className="absolute top-0 left-6 right-6 h-px bg-gradient-to-r from-orange-500/80 via-amber-400/60 to-transparent" />
              <span className="w-11 h-11 rounded-xl bg-orange-600/10 border border-orange-500/30 flex items-center justify-center text-orange-400 mb-5 group-hover:bg-orange-600/20 transition-colors">
                <Icon className="w-5 h-5" />
              </span>
              <h3 className="font-serif text-lg text-stone-100 leading-snug">{title}</h3>
              <p className="text-xs text-stone-400 mt-2 leading-relaxed">{desc}</p>
            </div>
          ))}
        </section>

        {/* 3. Craft note */}
        <section className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-10 items-end">
          <p className="max-w-3xl text-base text-stone-300 font-light leading-loose">
            Our lamps bring a soft sunset glow to bedrooms, desks and living rooms, while our 3D-printed stands
            give consoles, controllers and headsets a clean, weighted home on your desk. Everything is made at
            our studio on 60 Feet Road, Mirpur, and shipped to your door anywhere in Bangladesh.
          </p>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 self-start lg:self-end px-6 py-3 rounded-full bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white text-xs font-medium uppercase tracking-widest shadow-lg shadow-orange-600/30 transition-all"
          >
            <span>Explore Collection</span>
            <ArrowRightIcon className="w-4 h-4" />
          </Link>
        </section>

        {/* 4. Questions card */}
        <section className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-stone-900 via-stone-950 to-orange-950/60 border border-orange-500/30 p-8 sm:p-12">
          <div className="absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-orange-500/10 blur-3xl pointer-events-none" />
          <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="space-y-3">
              <span className="text-xs uppercase tracking-[0.35em] text-amber-300 font-semibold">
                Questions?
              </span>
              <p className="font-serif text-2xl sm:text-3xl text-stone-100 font-light">
                We&apos;re happy to help you choose.
              </p>
              <p className="text-sm text-stone-400">
                Message us on WhatsApp or send an email, we usually reply the same day.
              </p>
            </div>

            <div className="flex flex-col gap-3 shrink-0">
              <a
                href="https://wa.me/8801904482088"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 px-5 py-3 rounded-2xl bg-stone-900/80 border border-stone-700 hover:border-orange-500/60 text-sm text-stone-200 transition-colors"
              >
                <PhoneIcon className="w-4 h-4 text-orange-400" />
                <span>+880 1904-482088</span>
              </a>
              <a
                href="mailto:vyqen.tech@gmail.com"
                className="inline-flex items-center gap-3 px-5 py-3 rounded-2xl bg-stone-900/80 border border-stone-700 hover:border-orange-500/60 text-sm text-stone-200 transition-colors"
              >
                <MailIcon className="w-4 h-4 text-orange-400" />
                <span>vyqen.tech@gmail.com</span>
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
