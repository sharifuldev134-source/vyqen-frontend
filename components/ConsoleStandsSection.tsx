"use client";

import React from "react";
import Link from "next/link";
import { useGetAllProductsQuery } from "@/redux/api/productApi";
import { ProductCard } from "./ProductCard";
import { ArrowRightIcon, GamepadIcon } from "./Icons";

// 3D printed console & controller stands (category type "gaming")
export function ConsoleStandsSection() {
  const { data: apiProducts } = useGetAllProductsQuery();
  const stands = (apiProducts ?? []).filter((p) => p.isGaming);

  // Hidden while loading, on error, or when there are no stands
  if (stands.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl border border-orange-500/20 bg-gradient-to-b from-stone-900/80 to-stone-950 p-5 sm:p-10 space-y-8">
        <div className="absolute -top-32 right-0 w-96 h-96 rounded-full bg-orange-600/10 blur-3xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.25em] text-orange-400 font-semibold">
              <GamepadIcon className="w-4 h-4" />
              For gamers
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-stone-100 mt-1.5">
              3D Printed{" "}
              <span className="italic bg-gradient-to-r from-orange-400 to-amber-300 bg-clip-text text-transparent">
                Console Stands
              </span>
            </h2>
            <p className="text-sm text-stone-400 mt-2 leading-relaxed">
              Sturdy stands for your controllers and headset. Weighted, anti-slip and made to keep your desk tidy.
            </p>
          </div>
          <Link
            href="/products?dept=stands"
            className="self-start md:self-auto shrink-0 inline-flex items-center gap-2 text-xs uppercase tracking-widest text-orange-400 hover:text-orange-300 font-medium px-5 py-2.5 rounded-full border border-stone-700 hover:border-orange-500/50 transition-colors group"
          >
            View all stands
            <ArrowRightIcon className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        <div className="relative grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {stands.slice(0, 4).map((stand) => (
            <ProductCard key={stand.id} product={stand} />
          ))}
        </div>
      </div>
    </section>
  );
}
