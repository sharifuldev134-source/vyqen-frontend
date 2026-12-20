"use client";

import React, { Suspense, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Product } from "@/data/products";
import { ProductCard } from "@/components/ProductCard";
import { PageHeader } from "@/components/PageHeader";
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
  XIcon,
} from "@/components/Icons";

type Department = "all" | "lighting" | "stands";
type SortKey = "featured" | "price-asc" | "price-desc" | "discount" | "name";

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "discount", label: "Biggest Discount" },
  { value: "name", label: "Name: A to Z" },
];

// Set by the "View all" buttons (?dept=...), shown as a removable filter chip
const DEPARTMENT_LABELS: Record<Exclude<Department, "all">, string> = {
  lighting: "Lighting",
  stands: "3D Stands",
};

const discountOf = (p: Product) =>
  p.originalPrice && p.originalPrice > p.price ? (p.originalPrice - p.price) / p.originalPrice : 0;

// Featured: in stock first, then badged (NEW etc.), then the API order
const featuredRank = (p: Product) => (p.inStock ? 0 : 2) + (p.badge ? 0 : 1);

function sortProducts(list: Product[], sort: SortKey) {
  const sorted = [...list];
  switch (sort) {
    case "price-asc":
      return sorted.sort((a, b) => a.price - b.price);
    case "price-desc":
      return sorted.sort((a, b) => b.price - a.price);
    case "discount":
      return sorted.sort((a, b) => discountOf(b) - discountOf(a));
    case "name":
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    default:
      return sorted.sort((a, b) => featuredRank(a) - featuredRank(b));
  }
}

function matchesSearch(p: Product, q: string) {
  if (!q) return true;
  const haystack = [p.name, p.tagline, p.category, p.description, p.craft, p.badge]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  // Every word must match somewhere ("amber table" finds "Amber ... Table Lamp")
  return q
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}

function ProductsContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Filters live in the URL: refresh, back button and shared links keep them
  const rawCategory = searchParams.get("category") ?? "";
  const legacyStands = rawCategory === "Console Stand"; // old footer / home links
  const department: Department =
    (searchParams.get("dept") as Department) || (legacyStands ? "stands" : rawCategory ? "lighting" : "all");
  const category = legacyStands ? "" : rawCategory;
  const sort = (searchParams.get("sort") as SortKey) || "featured";
  const inStockOnly = searchParams.get("stock") === "1";

  const updateParams = (changes: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value === null || value === "") params.delete(key);
      else params.set(key, value);
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  // Search: instant in the box, written to the URL a moment after typing stops
  const [search, setSearch] = useState(() => searchParams.get("q") ?? "");
  const deferredSearch = useDeferredValue(search.trim().toLowerCase());
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (searchTimer.current) clearTimeout(searchTimer.current);
  }, []);
  const onSearchChange = (value: string) => {
    setSearch(value);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => updateParams({ q: value.trim() || null }), 400);
  };

  const { data: categoriesData } = useGetAllCategoriesQuery();
  const { data: apiProducts, isLoading, isError, refetch } = useGetAllProductsQuery();
  const products = useMemo(() => apiProducts ?? [], [apiProducts]);

  // Products of the chosen department
  const deptProducts = useMemo(
    () =>
      department === "all"
        ? products
        : products.filter((p) => (department === "stands" ? p.isGaming : !p.isGaming)),
    [products, department]
  );

  // Category pills: active categories of this department, with live counts.
  // Empty categories are hidden so nobody clicks into "0 results".
  const categoryOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of deptProducts) {
      if (p.category) counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
    }
    const ordered = (categoriesData?.data ?? [])
      .filter((c) => c.isActive)
      .filter((c) => (department === "all" ? true : department === "stands" ? c.type === "gaming" : c.type !== "gaming"))
      .map((c) => c.name)
      .filter((name) => counts.has(name));
    // Categories that have products but are missing from the category list
    for (const name of counts.keys()) if (!ordered.includes(name)) ordered.push(name);
    return ordered.map((name) => ({ name, count: counts.get(name) ?? 0 }));
  }, [categoriesData, deptProducts, department]);

  const filtered = useMemo(
    () =>
      sortProducts(
        deptProducts.filter(
          (p) =>
            (!category || p.category === category) &&
            (!inStockOnly || p.inStock) &&
            matchesSearch(p, deferredSearch)
        ),
        sort
      ),
    [deptProducts, category, inStockOnly, deferredSearch, sort]
  );

  const hasFilters = Boolean(category || inStockOnly || deferredSearch || sort !== "featured" || department !== "all");
  const resetFilters = () => {
    setSearch("");
    updateParams({ dept: null, category: null, q: null, stock: null, sort: null });
  };
  const selectDepartment = (id: Department) => {
    setSearch("");
    const params = new URLSearchParams();
    if (id !== "all") params.set("dept", id);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  // "All" with no filters: show the two collections as sections
  const showSections = department === "all" && !hasFilters;
  const lightingAll = useMemo(() => sortProducts(products.filter((p) => !p.isGaming), "featured"), [products]);
  const standsAll = useMemo(() => sortProducts(products.filter((p) => p.isGaming), "featured"), [products]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 sm:space-y-10">
      <PageHeader
        eyebrow="Shop"
        title={department === "stands" ? "Console" : department === "lighting" ? "Handmade" : "All"}
        highlight={department === "stands" ? "stands." : department === "lighting" ? "lamps." : "products."}
        desc="Cash on delivery all over Bangladesh. Dhaka 2-3 days, outside Dhaka 3-5 days."
      />

      {/* Filter bar */}
      <div className="bg-stone-900/70 p-3 sm:p-4 rounded-3xl border border-stone-800 backdrop-blur-md space-y-3 shadow-xl">
        <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
          <div className="relative flex-1">
            <SearchIcon className="w-4 h-4 text-orange-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              placeholder={department === "stands" ? "Search stands (PS5, Xbox, headset…)" : "Search by name, category, material…"}
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full bg-stone-950/80 border border-stone-800 rounded-2xl pl-10 pr-9 py-2.5 text-xs text-stone-100 placeholder-stone-500 focus:outline-none focus:border-orange-500 [&::-webkit-search-cancel-button]:hidden"
              aria-label="Search products"
            />
            {search && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-stone-400 hover:text-stone-100 hover:bg-stone-800 cursor-pointer"
                aria-label="Clear search"
              >
                <XIcon className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <label className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-3 py-2 rounded-2xl bg-stone-950/80 border border-stone-800 text-xs text-stone-300 cursor-pointer select-none hover:border-orange-500/40">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => updateParams({ stock: e.target.checked ? "1" : null })}
                className="accent-orange-500 w-3.5 h-3.5 cursor-pointer"
              />
              In stock only
            </label>

            <div className="flex-1 sm:flex-none relative">
              <SlidersIcon className="w-3.5 h-3.5 text-orange-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={sort}
                onChange={(e) => updateParams({ sort: e.target.value === "featured" ? null : e.target.value })}
                className="w-full bg-stone-950/80 border border-stone-800 rounded-2xl pl-8 pr-3 py-2 text-xs text-stone-200 focus:outline-none focus:border-orange-500 cursor-pointer"
                aria-label="Sort products"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {categoryOptions.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none -mx-1 px-1" role="group" aria-label="Category">
            {[{ name: "", count: deptProducts.length }, ...categoryOptions].map((opt) => {
              const active = category === opt.name;
              return (
                <button
                  key={opt.name || "all"}
                  onClick={() => updateParams({ category: opt.name || null, dept: department === "all" ? null : department })}
                  aria-pressed={active}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-medium uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? "bg-orange-600 text-white shadow-md shadow-orange-600/30"
                      : "bg-stone-950/80 hover:bg-stone-800 text-stone-300 border border-stone-800"
                  }`}
                >
                  {opt.name || "All"}
                  <span className={`text-[10px] ${active ? "text-orange-100" : "text-stone-500"}`}>{opt.count}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. Results */}
      {isError ? (
        <div className="py-16 text-center bg-stone-950/60 rounded-3xl border border-stone-800 p-8 space-y-3">
          <h3 className="font-serif text-lg text-stone-200">Could not load products</h3>
          <p className="text-xs text-stone-400">Please check your connection and try again.</p>
          <button onClick={() => refetch()} className="px-5 py-2 rounded-full bg-orange-600 text-white text-xs font-medium cursor-pointer">
            Try Again
          </button>
        </div>
      ) : isLoading ? (
        <ProductGridSkeleton />
      ) : showSections ? (
        <div className="space-y-14">
          <CollectionSection
            eyebrow="Lighting"
            title="Handmade Lamps"
            products={lightingAll}
            onViewAll={() => selectDepartment("lighting")}
          />
          {standsAll.length > 0 && (
            <CollectionSection
              eyebrow="For gamers"
              title="Console Stands"
              products={standsAll}
              onViewAll={() => selectDepartment("stands")}
            />
          )}
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-400 px-1">
            <span aria-live="polite">
              <strong className="text-orange-400 font-semibold">{filtered.length}</strong>{" "}
              {filtered.length === 1 ? "product" : "products"}
            </span>
            {department !== "all" && (
              <FilterChip
                label={DEPARTMENT_LABELS[department]}
                onRemove={() => updateParams({ dept: null, category: null })}
              />
            )}
            {category && <FilterChip label={category} onRemove={() => updateParams({ category: null })} />}
            {deferredSearch && <FilterChip label={`“${search.trim()}”`} onRemove={() => onSearchChange("")} />}
            {inStockOnly && <FilterChip label="In stock" onRemove={() => updateParams({ stock: null })} />}
            {hasFilters && (
              <button onClick={resetFilters} className="ml-auto text-orange-400 hover:text-orange-300 underline underline-offset-2 cursor-pointer">
                Reset all
              </button>
            )}
          </div>

          {filtered.length === 0 ? (
            <div className="py-16 text-center bg-stone-950/60 rounded-3xl border border-stone-800 p-8">
              <LampIcon className="w-8 h-8 text-orange-400 mx-auto mb-3" />
              <h3 className="font-serif text-lg text-stone-200">No products match your filters</h3>
              <p className="text-xs text-stone-400 mt-1 mb-4">Try another search word or clear the filters.</p>
              <button onClick={resetFilters} className="px-5 py-2 rounded-full bg-orange-600 text-white text-xs font-medium cursor-pointer">
                Clear Filters
              </button>
            </div>
          ) : (
            <ProductGrid products={filtered} />
          )}

          {department === "stands" && <StandHighlights />}
        </div>
      )}

      {/* 4. Custom order banner */}
      <div className="bg-stone-900/60 border border-orange-500/20 rounded-3xl p-6 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-5 text-center md:text-left">
        <div>
          <span className="text-xs uppercase tracking-widest text-orange-400 font-semibold">Custom Orders</span>
          <h3 className="font-serif text-xl sm:text-2xl font-light text-stone-100 mt-1">
            Need a custom size, colour or a personalised 3D desk piece?
          </h3>
          <p className="text-xs text-stone-400 mt-1 max-w-xl">
            We make custom lighting and 3D printed desk accessories, including gamertag engraving.
          </p>
        </div>
        <Link
          href="/contact"
          className="shrink-0 px-6 py-3 rounded-full bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-medium text-xs tracking-wider uppercase transition-all shadow-lg shadow-orange-600/30 flex items-center gap-2"
        >
          <span>Send Inquiry</span>
          <ArrowRightIcon className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}

function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

const SECTION_PREVIEW = 8;

function CollectionSection({
  eyebrow,
  title,
  products,
  onViewAll,
}: {
  eyebrow: string;
  title: string;
  products: Product[];
  onViewAll: () => void;
}) {
  return (
    <section className="space-y-5">
      <div className="flex items-end justify-between gap-4 pb-3 border-b border-stone-800">
        <div>
          <span className="text-[11px] uppercase tracking-[0.25em] text-orange-400 font-semibold">{eyebrow}</span>
          <h2 className="font-serif text-xl sm:text-3xl font-light text-stone-100 mt-1">{title}</h2>
        </div>
        <button
          onClick={onViewAll}
          className="shrink-0 text-[11px] sm:text-xs uppercase tracking-wider text-orange-400 hover:text-orange-300 font-medium inline-flex items-center gap-1.5 cursor-pointer"
        >
          <span>View all {products.length}</span>
          <ArrowRightIcon className="w-4 h-4" />
        </button>
      </div>
      {products.length === 0 ? (
        <p className="text-xs text-stone-500">No products here yet.</p>
      ) : (
        <ProductGrid products={products.slice(0, SECTION_PREVIEW)} />
      )}
    </section>
  );
}

function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 pl-2.5 pr-1 py-0.5 rounded-full bg-orange-600/15 border border-orange-500/30 text-orange-200 text-[11px]">
      {label}
      <button onClick={onRemove} className="p-0.5 rounded-full hover:bg-orange-600/30 cursor-pointer" aria-label={`Remove filter ${label}`}>
        <XIcon className="w-3 h-3" />
      </button>
    </span>
  );
}

function ProductGridSkeleton() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6" aria-busy="true" aria-label="Loading products">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="rounded-2xl sm:rounded-3xl border border-stone-800 overflow-hidden bg-stone-900/60 animate-pulse">
          <div className="aspect-[4/5] bg-stone-800/60" />
          <div className="p-4 space-y-2">
            <div className="h-2.5 w-1/3 rounded bg-stone-800" />
            <div className="h-3.5 w-3/4 rounded bg-stone-800" />
            <div className="h-3 w-1/2 rounded bg-stone-800" />
          </div>
        </div>
      ))}
    </div>
  );
}

function StandHighlights() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 pt-6 border-t border-stone-800">
      {[
        { icon: LayersIcon, title: "Fine Layer Printing", desc: "Smooth surface, no rough stepping." },
        { icon: GamepadIcon, title: "Stick-Safe Shape", desc: "Clears thumbsticks and triggers." },
        { icon: ShieldCheckIcon, title: "Weighted Anti-Slip Base", desc: "Stays put when you dock one-handed." },
        { icon: SparklesIcon, title: "Custom Gamertag", desc: "Engraving available on request." },
      ].map((f) => (
        <div key={f.title} className="p-4 rounded-2xl bg-stone-950/70 border border-orange-500/20">
          <f.icon className="w-5 h-5 text-orange-400 mb-2" />
          <h4 className="font-serif text-xs font-semibold text-stone-200">{f.title}</h4>
          <p className="text-[11px] text-stone-400 mt-0.5">{f.desc}</p>
        </div>
      ))}
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-4 py-24"><ProductGridSkeleton /></div>}>
      <ProductsContent />
    </Suspense>
  );
}
