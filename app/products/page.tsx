"use client";

import React, { useState, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Product } from "@/data/products";
import { Spinner } from "@/components/Spinner";
import { ProductCard } from "@/components/ProductCard";
import { useCart } from "@/context/CartContext";
import { useGetAllProductsQuery } from "@/redux/api/productApi";
import { useGetAllCategoriesQuery } from "@/redux/api/categoryApi";
import {
  SearchIcon,
  SlidersIcon,
  SparklesIcon,
  LampIcon,
  ArrowRightIcon,
  GamepadIcon,
  LayersIcon,
  ShieldCheckIcon,
  ShoppingBagIcon,
  EyeIcon,
  StarIcon,
  CheckIcon,
} from "@/components/Icons";

type Department = "all" | "lighting" | "stands";

function ProductsContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "All";

  // Determine initial department from search params
  const getInitialDepartment = (): Department => {
    if (initialCategory === "Console Stand") return "stands";
    if (initialCategory !== "All") return "lighting";
    return "all";
  };

  const [department, setDepartment] = useState<Department>(getInitialDepartment());
  const [lightingCategory, setLightingCategory] = useState<string>(
    initialCategory === "Console Stand" ? "All" : initialCategory
  );
  const [standCategory, setStandCategory] = useState<string>("All");
  const [material, setMaterial] = useState<string>("All");
  const [search, setSearch] = useState<string>("");
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc" | "rating">("featured");

  const { addToCart, setQuickViewProduct, formatPrice, showToast } = useCart();
  const [addedId, setAddedId] = useState<string | null>(null);

  const { data: categoriesData } = useGetAllCategoriesQuery();
  const { data: apiProducts, isLoading } = useGetAllProductsQuery();
  const lightingCategories = useMemo(
    () => ["All", ...(categoriesData?.data ?? []).filter((c) => c.isActive && c.type !== "gaming").map((c) => c.name)],
    [categoriesData]
  );
  const standCategories = useMemo(
    () => ["All", ...(categoriesData?.data ?? []).filter((c) => c.isActive && c.type === "gaming").map((c) => c.name)],
    [categoriesData]
  );
  const lightingMaterials = ["All", "Amber Glass", "Brass", "Terracotta", "Oak"];

  // Split products into two distinct collections
  const allLightingProducts = useMemo(
    () => (apiProducts ?? []).filter((p) => !p.isGaming),
    [apiProducts]
  );
  const allStandProducts = useMemo(
    () => (apiProducts ?? []).filter((p) => p.isGaming),
    [apiProducts]
  );

  // Filtered lighting products
  const filteredLighting = useMemo(() => {
    return allLightingProducts
      .filter((p) => {
        if (lightingCategory !== "All" && p.category !== lightingCategory) return false;
        if (material !== "All") {
          const matchesMat = p.materials.some((m) =>
            m.toLowerCase().includes(material.toLowerCase())
          );
          if (!matchesMat) return false;
        }
        if (search.trim()) {
          const q = search.toLowerCase();
          const matches =
            p.name.toLowerCase().includes(q) ||
            p.tagline.toLowerCase().includes(q) ||
            p.designer.toLowerCase().includes(q);
          if (!matches) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "price-asc") return a.price - b.price;
        if (sortBy === "price-desc") return b.price - a.price;
        if (sortBy === "rating") return b.rating - a.rating;
        return 0;
      });
  }, [allLightingProducts, lightingCategory, material, search, sortBy]);

  // Filtered stand products
  const filteredStands = useMemo(() => {
    return allStandProducts
      .filter((p) => {
        if (standCategory !== "All" && p.category !== standCategory) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          const matches =
            p.name.toLowerCase().includes(q) ||
            p.tagline.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q);
          if (!matches) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "price-asc") return a.price - b.price;
        if (sortBy === "price-desc") return b.price - a.price;
        if (sortBy === "rating") return b.rating - a.rating;
        return 0;
      });
  }, [allStandProducts, standCategory, search, sortBy]);

  const handleStandAddToCart = (stand: Product) => {
    addToCart(stand, 1, "Matte Obsidian");
    showToast(`${stand.name} (Matte Obsidian) added to your Atelier Bag`);
    setAddedId(stand.id);
    setTimeout(() => setAddedId(null), 1500);
  };

  const resetFilters = () => {
    setLightingCategory("All");
    setStandCategory("All");
    setMaterial("All");
    setSearch("");
    setSortBy("featured");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* 1. Header Banner with Department Navigation */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-stone-950 via-orange-950/40 to-stone-950 border border-orange-500/30 p-8 sm:p-14 text-center">
        <div className="relative z-10 max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-orange-950/70 border border-orange-500/40 text-orange-300 text-xs uppercase tracking-widest font-medium">
            <SparklesIcon className="w-3.5 h-3.5 text-amber-400" />
            <span>Vyqen Atelier Dossier &bull; 2026 Collection</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl font-light text-stone-100">
            {department === "stands"
              ? "3D Printed Console & Controller Docks"
              : department === "lighting"
              ? "Architectural Lighting Luminaires"
              : "The Curated Atelier Collection"}
          </h1>

          <p className="text-xs sm:text-sm text-stone-300 font-light max-w-xl mx-auto leading-relaxed">
            {department === "stands"
              ? "Sculptural battle-station architecture crafted with ultra-fine 0.16mm layer precision, weighted anti-slip bases, and tailored analog stick cradles."
              : department === "lighting"
              ? "Every luminaire is hand-assembled in limited atelier runs. Featuring mouth-blown amber glass, solid turned brass, and flicker-free circadian optics."
              : "Discover our dual collections: Handcrafted architectural lighting for peaceful sanctuaries, and precision 3D printed console stands for curated desk spaces."}
          </p>

          {/* Department Selector Pills */}
          <div className="pt-4 flex items-center justify-center gap-2 sm:gap-3 flex-wrap">
            {[
              { id: "all", label: "All Collections", icon: SparklesIcon },
              { id: "lighting", label: "Architectural Lighting", icon: LampIcon },
              { id: "stands", label: "3D Printed Console Stands", icon: GamepadIcon },
            ].map((dept) => {
              const Icon = dept.icon;
              const isActive = department === dept.id;

              return (
                <button
                  key={dept.id}
                  onClick={() => {
                    setDepartment(dept.id as Department);
                    resetFilters();
                  }}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold tracking-wider uppercase transition-all cursor-pointer ${
                    isActive
                      ? "bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-lg shadow-orange-600/30 scale-105 border border-orange-400"
                      : "bg-stone-900/90 hover:bg-stone-800 text-stone-300 border border-stone-800 hover:border-orange-500/40"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{dept.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Ambient halo glow */}
        <div className="absolute inset-0 bg-radial from-orange-500/10 via-transparent to-transparent pointer-events-none" />
      </div>

      {/* 2. Search & Sort Unified Bar */}
      <div className="bg-stone-900/70 p-5 rounded-3xl border border-orange-500/20 backdrop-blur-md space-y-4">
        {/* Department-Specific Filter Pills */}
        {department === "lighting" && (
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-stone-800/80">
            <span className="text-[11px] uppercase tracking-wider text-orange-400 font-semibold mr-1 shrink-0">
              Lighting Typology:
            </span>
            {lightingCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => setLightingCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer ${
                  lightingCategory === cat
                    ? "bg-orange-600 text-white shadow-md shadow-orange-600/30"
                    : "bg-stone-950/80 hover:bg-stone-850 text-stone-300 border border-stone-800"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {department === "stands" && (
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-stone-800/80">
            <span className="text-[11px] uppercase tracking-wider text-orange-400 font-semibold mr-1 shrink-0">
              Stand Categories:
            </span>
            {standCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => setStandCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer ${
                  standCategory === cat
                    ? "bg-orange-600 text-white shadow-md shadow-orange-600/30"
                    : "bg-stone-950/80 hover:bg-stone-850 text-stone-300 border border-stone-800"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Global Search & Sorting Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-center">
          {/* Search Box */}
          <div className="lg:col-span-5 relative">
            <SearchIcon className="w-4 h-4 text-orange-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={
                department === "stands"
                  ? "Search 3D stands (e.g. PlayStation, DualSense, Headset)..."
                  : "Search catalog by name, designer, material..."
              }
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-stone-950/80 border border-stone-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-stone-100 placeholder-stone-500 focus:outline-none focus:border-orange-500"
            />
          </div>

          {/* Material Filters (Lighting Only) */}
          {department === "lighting" ? (
            <div className="lg:col-span-4 flex items-center gap-1.5 overflow-x-auto">
              <span className="text-[11px] uppercase tracking-wider text-stone-400 shrink-0 mr-1">
                Material:
              </span>
              {lightingMaterials.map((mat) => (
                <button
                  key={mat}
                  onClick={() => setMaterial(mat)}
                  className={`px-3 py-1 rounded-xl text-xs transition-colors shrink-0 ${
                    material === mat
                      ? "bg-orange-600/20 border border-orange-500 text-orange-200"
                      : "bg-stone-950/60 border border-stone-800/80 text-stone-400 hover:text-stone-200"
                  }`}
                >
                  {mat}
                </button>
              ))}
            </div>
          ) : (
            <div className="lg:col-span-4 flex items-center gap-2 text-xs text-stone-400">
              <span className="px-2.5 py-1 rounded-lg bg-orange-600/10 border border-orange-500/20 text-orange-400 text-[11px]">
                0.16mm Layer Precision
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-stone-950 border border-stone-800 text-[11px]">
                PLA+ Bio-Polymer
              </span>
            </div>
          )}

          {/* Sort By Dropdown */}
          <div className="lg:col-span-3 flex items-center justify-end gap-2 text-xs">
            <SlidersIcon className="w-3.5 h-3.5 text-orange-400 shrink-0" />
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "featured" | "price-asc" | "price-desc" | "rating")
              }
              className="bg-stone-950/80 border border-stone-800 rounded-xl px-3 py-2 text-xs text-stone-200 focus:outline-none focus:border-orange-500"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* 3. Render View According to Department Selection */}

      {/* CASE A: DEPARTMENT === "stands" (Only 3D Console Stands View) */}
      {department === "stands" && (
        <div className="space-y-8">
          <div className="flex items-center justify-between text-xs text-stone-400 px-1">
            <span>
              Showing <strong className="text-orange-400 font-semibold">{filteredStands.length}</strong> 3D printed console & controller docks
            </span>
            {(standCategory !== "All" || search) && (
              <button
                onClick={resetFilters}
                className="text-orange-400 hover:text-orange-300 underline underline-offset-2"
              >
                Reset filters
              </button>
            )}
          </div>

          {isLoading ? <Spinner /> : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredStands.map((stand) => (
              <ProductCard key={stand.id} product={stand} />
            ))}
          </div>
          )}

          {/* 3D Print Engineering Badges */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6 border-t border-stone-800">
            {[
              { icon: LayersIcon, title: "0.16mm Layer Precision", desc: "Ultra-fine layer height eliminates rough stepping." },
              { icon: GamepadIcon, title: "Zero Stick Compression", desc: "Safe contour clears thumbsticks & triggers." },
              { icon: ShieldCheckIcon, title: "Weighted Anti-Slip Foot", desc: "Internal ballast for stable 1-handed docking." },
              { icon: SparklesIcon, title: "Custom Gamertag Ready", desc: "Bespoke engraving available on request." },
            ].map((f, i) => (
              <div key={i} className="p-4 rounded-2xl bg-stone-950/70 border border-orange-500/20">
                <f.icon className="w-5 h-5 text-orange-400 mb-2" />
                <h4 className="font-serif text-xs font-semibold text-stone-200">{f.title}</h4>
                <p className="text-[11px] text-stone-400 mt-0.5">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CASE B: DEPARTMENT === "lighting" (Only Lighting Luminaires View) */}
      {department === "lighting" && (
        <div className="space-y-8">
          <div className="flex items-center justify-between text-xs text-stone-400 px-1">
            <span>
              Showing <strong className="text-orange-400 font-semibold">{filteredLighting.length}</strong> architectural luminaires
            </span>
            {(lightingCategory !== "All" || material !== "All" || search) && (
              <button
                onClick={resetFilters}
                className="text-orange-400 hover:text-orange-300 underline underline-offset-2"
              >
                Reset filters
              </button>
            )}
          </div>

          {isLoading ? (
            <Spinner />
          ) : filteredLighting.length === 0 ? (
            <div className="py-20 text-center bg-stone-950/60 rounded-3xl border border-stone-800 p-8">
              <LampIcon className="w-8 h-8 text-orange-400 mx-auto mb-3" />
              <h3 className="font-serif text-lg text-stone-200">No luminaires match your criteria</h3>
              <p className="text-xs text-stone-400 mt-1 mb-4">Try clearing your filters or search terms.</p>
              <button
                onClick={resetFilters}
                className="px-5 py-2 rounded-full bg-orange-600 text-white text-xs font-medium"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredLighting.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* CASE C: DEPARTMENT === "all" (Separated Sections for Lighting and 3D Stands!) */}
      {department === "all" && (
        <div className="space-y-20">
          {/* SECTION 1: ARCHITECTURAL LIGHTING */}
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-stone-800">
              <div>
                <span className="text-xs uppercase tracking-[0.25em] text-orange-400 font-semibold">
                  Department I &bull; Luminescence
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-light text-stone-100 mt-1">
                  Architectural Lighting Collection
                </h2>
              </div>
              <button
                onClick={() => setDepartment("lighting")}
                className="text-xs uppercase tracking-wider text-orange-400 hover:text-orange-300 font-medium inline-flex items-center gap-1.5"
              >
                <span>Filter Lighting Only</span>
                <ArrowRightIcon className="w-4 h-4" />
              </button>
            </div>

            {isLoading ? (
              <Spinner />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredLighting.slice(0, 8).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>

          {/* SECTION 2: 3D PRINTED CONSOLE & CONTROLLER STANDS (SEPARATE DEDICATED SHOWCASE) */}
          {/* Hidden entirely when no gaming products come from the database */}
          {allStandProducts.length > 0 && (
          <div className="relative rounded-3xl bg-gradient-to-b from-stone-900/90 via-stone-950 to-stone-950 border border-orange-500/30 p-6 sm:p-10 shadow-2xl space-y-8 overflow-hidden">
            {/* Background Ambient Glow */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-orange-600/10 blur-3xl rounded-full pointer-events-none" />

            {/* Separate Header for 3D Stands */}
            <div className="relative flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-orange-500/20">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-600/15 border border-orange-500/30 text-orange-400 text-[11px] font-semibold uppercase tracking-widest mb-2">
                  <GamepadIcon className="w-4 h-4" />
                  <span>Department II &bull; Atelier 3D Print Lab</span>
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-light text-stone-100">
                  Precision 3D Printed Console & Controller Docks
                </h2>
                <p className="text-xs sm:text-sm text-stone-300 mt-2 font-light leading-relaxed">
                  Distinctly crafted desk accessories for modern battlestations. Contoured specifically for PlayStation 5 DualSense, Xbox Wireless, and audiophile headsets with weighted anti-slip felt footings.
                </p>
              </div>

              <button
                onClick={() => setDepartment("stands")}
                className="shrink-0 px-5 py-2.5 rounded-full bg-orange-600/20 hover:bg-orange-600 text-orange-300 hover:text-white border border-orange-500/40 text-xs font-semibold tracking-wider uppercase transition-all flex items-center gap-2 cursor-pointer"
              >
                <span>Explore Full 3D Lab</span>
                <ArrowRightIcon className="w-4 h-4" />
              </button>
            </div>

            {/* 3D Stands Dedicated Grid with Custom Finish Indicators */}
            <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredStands.map((stand) => {
                const isJustAdded = addedId === stand.id;

                return (
                  <div
                    key={stand.id}
                    className="group relative flex flex-col bg-stone-900/90 rounded-2xl sm:rounded-3xl border border-orange-500/20 overflow-hidden shadow-xl hover:border-orange-500/60 hover:shadow-2xl hover:shadow-orange-950/40 transition-all duration-500"
                  >
                    {/* Visual */}
                    <div className="relative aspect-[4/5] w-full overflow-hidden bg-stone-950">
                      <Image
                        src={stand.image}
                        alt={stand.name}
                        fill
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      />
                      <div className="absolute inset-0 bg-radial from-orange-500/10 via-transparent to-stone-950/50 pointer-events-none" />

                      {/* Badges */}
                      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1 items-start">
                        {stand.badge && (
                          <span className="bg-gradient-to-r from-orange-600 to-amber-600 text-white text-[10px] uppercase font-semibold tracking-widest px-2.5 py-0.5 rounded-full shadow-md">
                            {stand.badge}
                          </span>
                        )}
                        <span className="bg-stone-950/80 backdrop-blur-md text-orange-300 text-[10px] uppercase font-medium px-2 py-0.5 rounded-full border border-orange-500/30">
                          3D PLA+
                        </span>
                      </div>

                      {/* Quick Actions */}
                      <div className="absolute bottom-3 inset-x-3 z-10 flex gap-2 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                        <button
                          onClick={() => setQuickViewProduct(stand)}
                          className="flex-1 py-2 px-3 rounded-xl bg-stone-950/85 backdrop-blur-md hover:bg-stone-900 text-stone-200 border border-stone-700 text-xs font-medium flex items-center justify-center gap-1.5"
                        >
                          <EyeIcon className="w-3.5 h-3.5 text-orange-400" />
                          <span>Specs</span>
                        </button>
                        <button
                          onClick={() => handleStandAddToCart(stand)}
                          className="py-2 px-3.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-medium flex items-center justify-center"
                          aria-label="Add to bag"
                        >
                          {isJustAdded ? <CheckIcon className="w-4 h-4" /> : <ShoppingBagIcon className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3 bg-stone-900/90">
                      <div>
                        <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-orange-400 font-medium">
                          <span>{stand.designer}</span>
                          <span className="text-stone-400">{stand.dimensions}</span>
                        </div>

                        <Link href={`/products/${stand.id}`} className="block group/link mt-1">
                          <h3 className="font-serif text-base font-normal text-stone-100 group-hover/link:text-orange-300 transition-colors line-clamp-1">
                            {stand.name}
                          </h3>
                        </Link>

                        <p className="text-xs text-stone-400 mt-1 line-clamp-2 leading-relaxed">
                          {stand.tagline}
                        </p>
                      </div>

                      {/* Bottom Price & Button */}
                      <div className="pt-2 border-t border-stone-800 flex items-center justify-between">
                        <div>
                          <div className="flex items-baseline gap-2">
                            <span className="font-serif text-base font-semibold text-amber-200">
                              {formatPrice(stand.price)}
                            </span>
                            {stand.originalPrice && (
                              <span className="text-xs text-stone-500 line-through">
                                {formatPrice(stand.originalPrice)}
                              </span>
                            )}
                          </div>
                          {stand.rating > 0 && (
                            <div className="flex items-center gap-1 text-[10px] text-stone-400">
                              <StarIcon className="w-3 h-3 text-amber-400 fill-current" />
                              <span className="text-stone-300 font-medium">{stand.rating}</span>
                              <span>({stand.reviewsCount})</span>
                            </div>
                          )}
                        </div>

                        <button
                          onClick={() => handleStandAddToCart(stand)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-orange-600/20 hover:bg-orange-600 text-orange-300 hover:text-white border border-orange-500/40 text-xs font-medium transition-all"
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

            {/* Bottom 3D Print Highlights Strip */}
            <div className="pt-4 border-t border-orange-500/20 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-400 gap-3">
              <div className="flex items-center gap-4 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-stone-300">
                  <CheckIcon className="w-3.5 h-3.5 text-orange-400" />
                  0.16mm Layer Precision
                </span>
                <span className="inline-flex items-center gap-1.5 text-stone-300">
                  <CheckIcon className="w-3.5 h-3.5 text-orange-400" />
                  PS5 DualSense & Headset Tailored
                </span>
                <span className="inline-flex items-center gap-1.5 text-stone-300">
                  <CheckIcon className="w-3.5 h-3.5 text-orange-400" />
                  Weighted Anti-Slip Base
                </span>
              </div>

              <Link
                href="/contact"
                className="text-orange-400 hover:text-orange-300 underline underline-offset-4 text-xs tracking-wide"
              >
                Request Custom Color or Gamertag Engraving &rarr;
              </Link>
            </div>
          </div>
          )}
        </div>
      )}

      {/* 4. Bespoke Consultation Banner */}
      <div className="bg-stone-900/60 border border-orange-500/20 rounded-3xl p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <span className="text-xs uppercase tracking-widest text-orange-400 font-semibold">
            Bespoke Atelier Commissions
          </span>
          <h3 className="font-serif text-2xl font-light text-stone-100 mt-1">
            Need Custom Dimensions, Drops, or Custom 3D Desk Accessories?
          </h3>
          <p className="text-xs text-stone-400 mt-1 max-w-xl">
            Our atelier crafts custom architectural lighting arrays as well as customized 3D printed desk accessories with bespoke gamertag embossing.
          </p>
        </div>

        <Link
          href="/contact"
          className="shrink-0 px-6 py-3 rounded-full bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-medium text-xs tracking-wider uppercase transition-all shadow-lg shadow-orange-600/30 flex items-center gap-2"
        >
          <span>Send Commission Inquiry</span>
          <ArrowRightIcon className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="text-center py-24 text-stone-400">Loading atelier collection...</div>}>
      <ProductsContent />
    </Suspense>
  );
}
