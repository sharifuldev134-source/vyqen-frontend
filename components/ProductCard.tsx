"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Product } from "@/data/products";
import { useCart, getMaxQty } from "@/context/CartContext";
import { StarIcon, ShoppingBagIcon, HeartIcon, EyeIcon } from "./Icons";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart, toggleWishlist, isInWishlist, openProductPage, formatPrice } = useCart();
  const [isHovered, setIsHovered] = useState(false);
  const isWish = isInWishlist(product.id);
  const isOutOfStock = getMaxQty(product) <= 0;

  return (
    <div
      className="group relative flex flex-col bg-stone-900/90 rounded-2xl sm:rounded-3xl border border-orange-500/20 overflow-hidden shadow-lg sm:shadow-xl shadow-stone-950/40 hover:border-orange-500/50 hover:shadow-2xl hover:shadow-orange-950/30 transition-all duration-500"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Visual Image Container */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-stone-950">
        <Link href={`/products/${product.id}`} className="absolute inset-0" aria-label={product.name}>
        <Image
          src={isHovered && product.secondaryImage ? product.secondaryImage : product.image}
          alt={product.name}
          fill
          className={`object-cover transition-all duration-700 ease-out group-hover:scale-105 ${
            isOutOfStock ? "grayscale opacity-60" : ""
          }`}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 33vw"
        />
        </Link>

        {/* Ambient warm light glow effect behind the lamp */}
        <div className="absolute inset-0 bg-radial from-orange-500/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

        {/* Out of Stock Overlay */}
        {isOutOfStock && (
          <div className="absolute inset-0 z-[5] flex items-center justify-center bg-stone-950/40 pointer-events-none">
            <span className="px-3 sm:px-4 py-1 sm:py-1.5 rounded-full bg-red-600/90 text-white text-[10px] sm:text-[11px] uppercase font-semibold tracking-widest shadow-lg shadow-red-950/50">
              Out of Stock
            </span>
          </div>
        )}

        {/* Badge */}
        {product.badge && (
          <div className="absolute top-2.5 left-2.5 sm:top-3.5 sm:left-3.5 z-10 pointer-events-none">
            <span className="bg-gradient-to-r from-orange-600 to-amber-600 text-white text-[9px] sm:text-[10px] uppercase font-semibold tracking-widest px-2 sm:px-3 py-0.5 sm:py-1 rounded-full shadow-lg shadow-orange-950/50">
              {product.badge}
            </span>
          </div>
        )}

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product.id);
          }}
          className={`absolute top-2 right-2 sm:top-3.5 sm:right-3.5 z-10 p-2 sm:p-2.5 rounded-full backdrop-blur-md transition-all duration-300 ${
            isWish
              ? "bg-orange-600 text-white shadow-lg shadow-orange-600/40"
              : "bg-stone-950/60 hover:bg-stone-900 text-stone-300 hover:text-stone-100 border border-stone-700/50"
          }`}
          aria-label="Save to Wishlist"
        >
          <HeartIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current" />
        </button>

        {/* Quick View Hover Pill */}
        <div className="absolute bottom-3 inset-x-3 z-10 hidden lg:flex gap-2 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
          <button
            onClick={() => openProductPage(product)}
            className="flex-1 py-2.5 px-3 rounded-2xl bg-stone-950/80 backdrop-blur-md hover:bg-stone-900 text-stone-200 border border-stone-700/80 text-xs font-medium tracking-wide flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <EyeIcon className="w-4 h-4 text-orange-400" />
            <span>View Details</span>
          </button>
          {!isOutOfStock && (
            <button
              onClick={() => addToCart(product)}
              className="py-2.5 px-4 rounded-2xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white shadow-lg shadow-orange-600/40 text-xs font-medium flex items-center justify-center transition-all cursor-pointer"
              aria-label="Add to bag"
            >
              <ShoppingBagIcon className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Info Body */}
      <div className="p-3 sm:p-6 flex-1 flex flex-col justify-between space-y-2 sm:space-y-3">
        <div>
          <div className="flex items-center justify-between gap-2 text-[9px] sm:text-[11px] uppercase tracking-wider text-orange-400 font-medium">
            <span className="truncate">{product.category}</span>
            <span className="hidden sm:inline text-stone-400 shrink-0">{product.designer}</span>
          </div>

          <Link href={`/products/${product.id}`} className="block group/link mt-1 sm:mt-1.5">
            <h3 className="font-serif text-sm sm:text-lg leading-snug font-normal text-stone-100 group-hover/link:text-orange-300 transition-colors line-clamp-1">
              {product.name}
            </h3>
          </Link>

          <p className="hidden sm:block text-xs text-stone-400 mt-1 line-clamp-2 leading-relaxed">
            {product.tagline}
          </p>
        </div>

        {/* Bottom meta & Price */}
        <div className="pt-2 sm:pt-3 border-t border-stone-800/80 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="font-serif text-sm sm:text-lg font-semibold text-amber-200">
                {formatPrice(product.price)}
              </span>
              {isOutOfStock && (
                <span className="hidden sm:inline text-[10px] uppercase tracking-wider font-medium text-red-400">
                  Out of Stock
                </span>
              )}
              {product.originalPrice && (
                <span className="text-[10px] sm:text-xs text-stone-500 line-through">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
            </div>
            {product.rating > 0 && (
            <div className="flex items-center gap-1.5 text-[11px] text-stone-400 mt-0.5">
              <div className="flex text-amber-400">
                <StarIcon className="w-3 h-3" />
              </div>
              <span className="font-medium text-stone-300">{product.rating}</span>
              <span>({product.reviewsCount})</span>
            </div>
            )}
          </div>

          {!isOutOfStock && (
            <button
              onClick={() => addToCart(product)}
              className="sm:hidden shrink-0 w-8 h-8 rounded-full bg-gradient-to-r from-orange-600 to-amber-600 text-white flex items-center justify-center shadow-md shadow-orange-600/30 active:scale-95 transition-transform cursor-pointer"
              aria-label={`Add ${product.name} to bag`}
            >
              <ShoppingBagIcon className="w-4 h-4" />
            </button>
          )}
          <Link
            href={`/products/${product.id}`}
            className="hidden sm:inline shrink-0 text-xs font-medium text-orange-400 hover:text-orange-300 tracking-wide underline underline-offset-4 decoration-orange-500/40"
          >
            Details &rarr;
          </Link>
        </div>

        {/* Pre-order via WhatsApp when out of stock */}
        {isOutOfStock && (
          <div className="p-2 sm:p-3 rounded-xl sm:rounded-2xl bg-red-500/10 border border-red-500/30 space-y-2">
            <p className="hidden sm:block text-[11px] text-stone-300 leading-snug">
              Out of stock. For pre-order, please contact us on WhatsApp.
            </p>
            <a
              href={`https://wa.me/8801904482088?text=${encodeURIComponent(
                `Hi, I want to pre-order "${product.name}".`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2 px-2 sm:px-3 rounded-lg sm:rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] sm:text-[11px] font-medium uppercase tracking-wider flex items-center justify-center transition-all"
            >
              <span className="sm:hidden">Pre-order</span>
              <span className="hidden sm:inline">Pre-order on WhatsApp</span>
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

