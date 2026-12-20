"use client";

import React, { useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { PRODUCTS, Product } from "@/data/products";
import { useGetAllProductsQuery, useGetSingleProductQuery } from "@/redux/api/productApi";
import { useCart } from "@/context/CartContext";
import { ProductCard } from "@/components/ProductCard";
import {
  ShoppingBagIcon,
  HeartIcon,
  ShieldCheckIcon,
  TruckIcon,
  RotateCcwIcon,
  ArrowRightIcon,
  CheckIcon,
  PhoneIcon,
  PlusIcon,
  MinusIcon,
} from "@/components/Icons";

const WHATSAPP_NUMBER = "8801904482088";
// Keep in sync with the backend delivery charges
const DELIVERY = { inside: 70, outside: 120 };

export default function ProductDetailPage() {
  const params = useParams();
  const id = params?.id as string;

  const localProduct = PRODUCTS.find((p) => p.id === id);
  const { data: apiProduct, isLoading, isError, refetch } = useGetSingleProductQuery(id, { skip: !!localProduct });
  const { data: apiProducts } = useGetAllProductsQuery();
  const product = localProduct ?? apiProduct;

  if (!product && isLoading) return <DetailSkeleton />;

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <h2 className="font-serif text-3xl text-stone-100">{isError ? "Could not load this product" : "Product Not Found"}</h2>
        <p className="text-stone-400 mt-2 text-sm">
          {isError ? "Please check your connection and try again." : "This product may have been removed or is no longer available."}
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          {isError && (
            <button onClick={() => refetch()} className="px-6 py-2.5 rounded-full bg-orange-600 text-white text-xs uppercase tracking-wider cursor-pointer">
              Try Again
            </button>
          )}
          <Link href="/products" className="px-6 py-2.5 rounded-full border border-orange-500/40 text-orange-300 text-xs uppercase tracking-wider">
            Back to Collection
          </Link>
        </div>
      </div>
    );
  }

  // Related: same category first. Only real (API) products, unless this is a demo product.
  const pool: Product[] = localProduct ? [...(apiProducts ?? []), ...PRODUCTS] : apiProducts ?? [];
  const others = pool.filter((p) => p.id !== product.id);
  const related = [
    ...others.filter((p) => p.category === product.category),
    ...others.filter((p) => p.category !== product.category),
  ].slice(0, 4);

  // key: switching to a related product starts fresh (first image, qty 1)
  return <ProductDetail key={product.id} product={product} related={related} />;
}

function ProductDetail({ product, related }: { product: Product; related: Product[] }) {
  const { addToCart, toggleWishlist, isInWishlist, formatPrice, cart, setIsCheckoutOpen, showToast } = useCart();

  const images = useMemo(
    () => Array.from(new Set([...(product.gallery ?? []), product.image].filter(Boolean))),
    [product]
  );
  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const isWish = isInWishlist(product.id);
  const stockQty = product.stockQuantity;
  const hasQtyLimit = Boolean(product.isApi && typeof stockQty === "number");
  const isOutOfStock = !product.inStock || (hasQtyLimit && (stockQty ?? 0) <= 0);
  const inCartQty = cart.find((i) => i.product.id === product.id)?.quantity ?? 0;
  // What can still be added, counting what's already in the bag
  const maxQty = hasQtyLimit ? Math.max((stockQty ?? 0) - inCartQty, 0) : 99;
  const lowStock = hasQtyLimit && (stockQty ?? 0) > 0 && (stockQty ?? 0) <= 5;
  const savePercent =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  const waLink = (text: string) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

  const showImage = (idx: number) => setActiveImg((idx + images.length) % images.length);

  const handleAdd = () => {
    addToCart(product, Math.max(1, Math.min(qty, maxQty)));
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1600);
    setQty(1);
  };

  const handleBuyNow = () => {
    if (maxQty > 0) addToCart(product, Math.max(1, Math.min(qty, maxQty)));
    setIsCheckoutOpen(true);
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: product.name, url });
      } else {
        await navigator.clipboard.writeText(url);
        showToast("Link copied");
      }
    } catch {
      // user closed the share sheet
    }
  };

  const specs = [
    { label: "Light Output", value: product.isApi ? product.output : product.lumens },
    { label: "Power", value: product.isApi ? product.power : product.wattage },
    { label: "Material / Craft", value: product.isApi ? product.craft : product.materials.join(", ") },
    { label: "Dimensions", value: product.dimensions },
    { label: "Warranty", value: product.warranty },
  ].filter((x) => x.value);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-28 lg:pb-16 space-y-14">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-stone-400 min-w-0" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-orange-400 transition-colors shrink-0">Home</Link>
        <span>/</span>
        <Link href="/products" className="hover:text-orange-400 transition-colors shrink-0">Collection</Link>
        {product.category && (
          <>
            <span>/</span>
            <Link
              href={`/products?category=${encodeURIComponent(product.category)}`}
              className="hover:text-orange-400 transition-colors shrink-0"
            >
              {product.category}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-stone-200 truncate">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-14">
        {/* ============ Gallery ============ */}
        <div className="lg:col-span-7 space-y-3 lg:sticky lg:top-24 lg:self-start">
          <div
            className="group relative aspect-square w-full rounded-3xl overflow-hidden bg-stone-900 border border-orange-500/25 shadow-2xl"
            onTouchStart={(e) => (touchStartX.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return;
              const dx = e.changedTouches[0].clientX - touchStartX.current;
              if (Math.abs(dx) > 40) showImage(activeImg + (dx < 0 ? 1 : -1));
              touchStartX.current = null;
            }}
          >
            <Image
              key={images[activeImg]}
              src={images[activeImg] || product.image}
              alt={`${product.name}, image ${activeImg + 1} of ${images.length}`}
              fill
              priority
              className={`object-cover animate-fade-in ${isOutOfStock ? "grayscale-40" : ""}`}
              sizes="(max-width: 1024px) 100vw, 700px"
            />

            {/* Badges */}
            <div className="absolute top-4 left-4 flex flex-col items-start gap-2">
              {product.badge && (
                <span className="bg-gradient-to-r from-orange-600 to-amber-600 text-white text-[11px] uppercase tracking-widest font-semibold px-3 py-1 rounded-full shadow-lg">
                  {product.badge}
                </span>
              )}
              {savePercent > 0 && (
                <span className="bg-emerald-600 text-white text-[11px] font-semibold px-3 py-1 rounded-full shadow-lg">
                  Save {savePercent}%
                </span>
              )}
            </div>

            {/* Wishlist + share */}
            <div className="absolute top-4 right-4 flex flex-col gap-2">
              <button
                onClick={() => toggleWishlist(product.id)}
                aria-pressed={isWish}
                aria-label={isWish ? "Remove from wishlist" : "Add to wishlist"}
                className={`p-2.5 rounded-full backdrop-blur-md transition-all cursor-pointer ${
                  isWish
                    ? "bg-orange-600 text-white shadow-lg shadow-orange-600/40"
                    : "bg-stone-950/60 hover:bg-stone-900 text-stone-300 hover:text-stone-100 border border-stone-700/60"
                }`}
              >
                <HeartIcon className="w-5 h-5 fill-current" />
              </button>
              <button
                onClick={handleShare}
                aria-label="Share this product"
                className="p-2.5 rounded-full backdrop-blur-md bg-stone-950/60 hover:bg-stone-900 text-stone-300 hover:text-stone-100 border border-stone-700/60 cursor-pointer"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
                  <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
                </svg>
              </button>
            </div>

            {/* Prev / next */}
            {images.length > 1 && (
              <>
                {[
                  { dir: -1, label: "Previous image", pos: "left-3", path: "m15 18-6-6 6-6" },
                  { dir: 1, label: "Next image", pos: "right-3", path: "m9 18 6-6-6-6" },
                ].map((b) => (
                  <button
                    key={b.dir}
                    onClick={() => showImage(activeImg + b.dir)}
                    aria-label={b.label}
                    className={`absolute ${b.pos} top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-stone-950/60 backdrop-blur-md border border-stone-700/60 text-stone-100 flex items-center justify-center sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer hover:bg-stone-900`}
                  >
                    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d={b.path} />
                    </svg>
                  </button>
                ))}
                <span className="absolute bottom-4 right-4 px-2.5 py-1 rounded-full bg-stone-950/70 text-[11px] text-stone-200 backdrop-blur-md">
                  {activeImg + 1} / {images.length}
                </span>
              </>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-none">
              {images.map((img, idx) => (
                <button
                  key={img}
                  onClick={() => setActiveImg(idx)}
                  aria-label={`Show image ${idx + 1}`}
                  aria-current={activeImg === idx}
                  className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                    activeImg === idx ? "border-orange-500" : "border-stone-800 opacity-60 hover:opacity-100"
                  }`}
                >
                  <Image src={img} alt="" fill className="object-cover" sizes="80px" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ============ Buy box ============ */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            {product.category && (
              <Link
                href={`/products?category=${encodeURIComponent(product.category)}`}
                className="text-[11px] uppercase tracking-[0.2em] text-orange-400 font-semibold hover:text-orange-300"
              >
                {product.category}
              </Link>
            )}
            <h1 className="font-serif text-3xl sm:text-4xl font-light text-stone-100 mt-1.5 leading-tight">{product.name}</h1>
            {product.tagline && <p className="text-sm text-stone-400 mt-2 leading-relaxed">{product.tagline}</p>}
          </div>

          {/* Price + stock */}
          <div className="p-4 sm:p-5 rounded-2xl bg-stone-900/60 border border-stone-800 space-y-3">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-serif text-3xl text-amber-300">{formatPrice(product.price)}</span>
              {savePercent > 0 && product.originalPrice && (
                <>
                  <span className="text-stone-500 line-through">{formatPrice(product.originalPrice)}</span>
                  <span className="text-xs font-semibold text-emerald-400">
                    You save {formatPrice(product.originalPrice - product.price)}
                  </span>
                </>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className={`w-2 h-2 rounded-full ${isOutOfStock ? "bg-red-500" : lowStock ? "bg-amber-400" : "bg-emerald-400"}`} />
              <span className={isOutOfStock ? "text-red-300" : lowStock ? "text-amber-300" : "text-emerald-300"}>
                {isOutOfStock
                  ? "Out of stock"
                  : lowStock
                  ? `Only ${stockQty} left, order soon`
                  : product.stockStatusText || "In stock, ready to ship"}
              </span>
              {inCartQty > 0 && <span className="ml-auto text-stone-400">{inCartQty} in your bag</span>}
            </div>
          </div>

          {/* Actions */}
          {isOutOfStock ? (
            <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 space-y-3">
              <p className="text-sm text-red-200">This product is out of stock right now.</p>
              <a
                href={waLink(`Hi, I want to pre-order "${product.name}".`)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-6 rounded-2xl bg-[#25D366] hover:brightness-110 text-white font-medium text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2"
              >
                <PhoneIcon className="w-4 h-4" />
                Pre-order on WhatsApp
              </a>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="text-xs text-stone-400">Quantity</span>
                <div className="flex items-center rounded-2xl border border-stone-700 bg-stone-900/90">
                  <button
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    disabled={qty <= 1}
                    aria-label="Decrease quantity"
                    className="p-2.5 text-stone-300 hover:text-orange-400 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <MinusIcon className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold text-stone-100" aria-live="polite">{qty}</span>
                  <button
                    onClick={() => setQty((q) => Math.min(Math.max(maxQty, 1), q + 1))}
                    disabled={qty >= maxQty}
                    aria-label="Increase quantity"
                    className="p-2.5 text-stone-300 hover:text-orange-400 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <PlusIcon className="w-4 h-4" />
                  </button>
                </div>
                {hasQtyLimit && maxQty === 0 && (
                  <span className="text-[11px] text-amber-300">All available stock is in your bag</span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  onClick={handleAdd}
                  disabled={maxQty === 0}
                  className={`py-3.5 px-5 rounded-2xl border text-xs font-semibold uppercase tracking-widest transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                    justAdded
                      ? "bg-emerald-600 border-emerald-500 text-white"
                      : "bg-stone-900 border-orange-500/50 text-orange-200 hover:bg-orange-600/15"
                  }`}
                >
                  {justAdded ? <CheckIcon className="w-4 h-4" /> : <ShoppingBagIcon className="w-4 h-4" />}
                  {justAdded ? "Added to Bag" : "Add to Bag"}
                </button>
                <button
                  onClick={handleBuyNow}
                  className="py-3.5 px-5 rounded-2xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white text-xs font-semibold uppercase tracking-widest shadow-xl shadow-orange-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  Buy Now • {formatPrice(product.price * Math.max(1, qty))}
                </button>
              </div>

              <a
                href={waLink(`Hi, I have a question about "${product.name}".`)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 text-xs text-stone-400 hover:text-emerald-300 py-1"
              >
                <PhoneIcon className="w-3.5 h-3.5" />
                Have a question? Ask us on WhatsApp
              </a>
            </div>
          )}

          {/* Delivery & trust */}
          <div className="rounded-2xl border border-stone-800 divide-y divide-stone-800 text-xs">
            <div className="flex items-start gap-3 p-4">
              <TruckIcon className="w-5 h-5 text-orange-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-stone-100 font-medium">Delivery all over Bangladesh</p>
                <p className="text-stone-400 mt-0.5">
                  Inside Dhaka ৳{DELIVERY.inside} (2-3 days) • Outside Dhaka ৳{DELIVERY.outside} (3-5 days)
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4">
              <ShieldCheckIcon className="w-5 h-5 text-orange-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-stone-100 font-medium">Cash on Delivery</p>
                <p className="text-stone-400 mt-0.5">Pay when you receive it. We call to confirm every order.</p>
              </div>
            </div>
            {(product.warranty || !product.isApi) && (
              <div className="flex items-start gap-3 p-4">
                <RotateCcwIcon className="w-5 h-5 text-orange-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-stone-100 font-medium">{product.warranty || "Warranty included"}</p>
                  <p className="text-stone-400 mt-0.5">Problem with your piece? Contact us and we will sort it out.</p>
                </div>
              </div>
            )}
          </div>

          {/* Quick specs */}
          {specs.length > 0 && (
            <dl className="grid grid-cols-2 gap-2.5 text-xs">
              {specs.map((x) => (
                <div key={x.label} className="p-3 rounded-2xl bg-stone-900/60 border border-stone-800">
                  <dt className="text-stone-500">{x.label}</dt>
                  <dd className="text-stone-100 font-medium mt-0.5 break-words">{x.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>

      {/* ============ Description ============ */}
      {(product.description || product.features.length > 0) && (
        <section className="bg-stone-900/60 rounded-3xl p-6 sm:p-10 border border-orange-500/20 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-3">
            <h2 className="font-serif text-2xl font-light text-stone-100">About this piece</h2>
            {product.description && (
              <p className="text-sm text-stone-300 leading-relaxed whitespace-pre-line">{product.description}</p>
            )}
          </div>
          {product.features.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs uppercase tracking-widest text-orange-400 font-semibold">Highlights</h3>
              <ul className="space-y-2">
                {product.features.map((feat, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-stone-300">
                    <span className="w-4 h-4 mt-0.5 rounded-full bg-orange-600/20 text-orange-400 flex items-center justify-center shrink-0">
                      <CheckIcon className="w-2.5 h-2.5" />
                    </span>
                    {feat}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* ============ Related ============ */}
      {related.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <span className="text-xs uppercase tracking-widest text-orange-400 font-semibold">More to explore</span>
              <h2 className="font-serif text-2xl sm:text-3xl font-light text-stone-100 mt-1">You May Also Like</h2>
            </div>
            <Link
              href="/products"
              className="shrink-0 text-xs uppercase tracking-widest text-orange-400 hover:text-orange-300 font-medium flex items-center gap-1"
            >
              View All <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* ============ Mobile sticky buy bar ============ */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-stone-950/95 backdrop-blur-md border-t border-orange-500/20 px-4 py-3 flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] text-stone-400 truncate">{product.name}</p>
          <p className="font-serif text-lg text-amber-300 leading-tight">{formatPrice(product.price)}</p>
        </div>
        {isOutOfStock ? (
          <a
            href={waLink(`Hi, I want to pre-order "${product.name}".`)}
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-3 rounded-2xl bg-[#25D366] text-white text-xs font-semibold uppercase tracking-wider"
          >
            Pre-order
          </a>
        ) : (
          <>
            <button
              onClick={handleAdd}
              disabled={maxQty === 0}
              aria-label="Add to bag"
              className={`p-3 rounded-2xl border cursor-pointer disabled:opacity-40 ${
                justAdded ? "bg-emerald-600 border-emerald-500 text-white" : "border-orange-500/50 text-orange-200"
              }`}
            >
              {justAdded ? <CheckIcon className="w-5 h-5" /> : <ShoppingBagIcon className="w-5 h-5" />}
            </button>
            <button
              onClick={handleBuyNow}
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-orange-600 to-amber-600 text-white text-xs font-semibold uppercase tracking-wider shadow-lg shadow-orange-600/30 cursor-pointer"
            >
              Buy Now
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 animate-pulse" aria-busy="true">
      <div className="lg:col-span-7 aspect-square rounded-3xl bg-stone-900" />
      <div className="lg:col-span-5 space-y-4">
        <div className="h-3 w-24 rounded bg-stone-800" />
        <div className="h-9 w-3/4 rounded bg-stone-800" />
        <div className="h-4 w-full rounded bg-stone-800" />
        <div className="h-24 rounded-2xl bg-stone-900" />
        <div className="h-12 rounded-2xl bg-stone-900" />
        <div className="h-32 rounded-2xl bg-stone-900" />
      </div>
    </div>
  );
}
