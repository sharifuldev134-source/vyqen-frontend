"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { SearchIcon, CheckIcon, PhoneIcon, MailIcon, XIcon } from "@/components/Icons";
import { useLazyTrackOrderQuery, OrderStatus } from "@/redux/api/orderApi";
import { PageHeader } from "@/components/PageHeader";

// Order of the delivery pipeline (cancelled is shown separately)
const STEPS: { status: OrderStatus; title: string; desc: string }[] = [
  { status: "pending", title: "Order Placed", desc: "We received your order" },
  { status: "confirmed", title: "Confirmed", desc: "Our team confirmed it with you" },
  { status: "processing", title: "Preparing", desc: "Checked, tested and packed" },
  { status: "shipped", title: "Shipped", desc: "Handed to the courier" },
  { status: "delivered", title: "Delivered", desc: "Delivered to your address" },
];

const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Order Placed",
  confirmed: "Confirmed",
  processing: "Preparing Your Order",
  shipped: "On The Way",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(() => searchParams.get("order") ?? "");
  const [phone, setPhone] = useState("");
  const [trackOrder, { data, error, isFetching, isUninitialized }] = useLazyTrackOrderQuery();

  const order = data?.data;
  const errorMessage =
    error && "data" in error
      ? (error.data as { message?: string })?.message ?? "Could not find your order."
      : error
      ? "Could not reach the server. Please try again."
      : "";

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNumber.trim() || !phone.trim()) return;
    trackOrder({ orderNumber, phone });
  };

  const currentStep = order ? STEPS.findIndex((s) => s.status === order.orderStatus) : -1;
  const isCancelled = order?.orderStatus === "cancelled";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <PageHeader
        center
        eyebrow="Order tracking"
        title="Where's my"
        highlight="order?"
        desc="Enter the order number you got after checkout and the phone number you ordered with."
      />

      {/* Search form */}
      <form
        onSubmit={onSubmit}
        className="max-w-2xl mx-auto grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-2 bg-stone-900/80 border border-stone-800 focus-within:border-orange-500/50 p-2 rounded-2xl shadow-xl transition-colors"
      >
        <label className="relative">
          <span className="sr-only">Order number</span>
          <SearchIcon className="w-4 h-4 text-orange-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            required
            placeholder="Order number (VYQ-…)"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            className="w-full bg-stone-950/40 rounded-xl pl-10 pr-3 py-2.5 text-xs text-stone-100 placeholder-stone-500 focus:outline-none focus:ring-1 focus:ring-orange-500 font-mono"
          />
        </label>
        <label className="relative">
          <span className="sr-only">Phone number</span>
          <PhoneIcon className="w-4 h-4 text-orange-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            placeholder="Phone (01XXXXXXXXX)"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full bg-stone-950/40 rounded-xl pl-10 pr-3 py-2.5 text-xs text-stone-100 placeholder-stone-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
          />
        </label>
        <button
          type="submit"
          disabled={isFetching}
          className="py-2.5 px-6 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-medium text-xs uppercase tracking-wider transition-all cursor-pointer shadow-md shadow-orange-600/30 disabled:opacity-60 disabled:cursor-wait"
        >
          {isFetching ? "Searching…" : "Track"}
        </button>
      </form>

      {errorMessage && !isFetching && (
        <p className="max-w-2xl mx-auto text-center text-xs text-red-300 bg-red-950/30 border border-red-900/50 rounded-xl px-4 py-3">
          {errorMessage}
        </p>
      )}

      {isUninitialized && (
        <p className="text-center text-xs text-stone-500">
          Can&apos;t find your order number? Contact us below and we&apos;ll help.
        </p>
      )}

      {/* Result */}
      {order && !isFetching && !error && (
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Header */}
          <div className="bg-stone-900/60 rounded-3xl p-6 sm:p-8 border border-orange-500/25 backdrop-blur-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs uppercase tracking-widest text-orange-400 font-semibold font-mono">
                Order #{order.orderNumber}
              </span>
              <h3 className="font-serif text-2xl font-light text-stone-100 mt-1">
                {STATUS_LABEL[order.orderStatus]}
              </h3>
              <p className="text-xs text-stone-400 mt-0.5">
                {order.customerName} • {order.city} • Placed {formatDate(order.createdAt)}
              </p>
            </div>
            <div
              className={`text-xs px-3.5 py-1.5 rounded-full flex items-center gap-2 border ${
                isCancelled
                  ? "bg-red-950/60 border-red-500/30 text-red-300"
                  : order.orderStatus === "delivered"
                  ? "bg-emerald-950/60 border-emerald-500/30 text-emerald-300"
                  : "bg-orange-950/60 border-orange-500/30 text-orange-300"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isCancelled ? "bg-red-400" : order.orderStatus === "delivered" ? "bg-emerald-400" : "bg-orange-400 animate-pulse"
                }`}
              />
              <span>Last update {formatDate(order.updatedAt)}</span>
            </div>
          </div>

          {/* Timeline */}
          <div className="bg-stone-900/60 rounded-3xl p-6 sm:p-10 border border-orange-500/25 backdrop-blur-md">
            {isCancelled ? (
              <div className="flex items-center gap-3 text-sm text-red-300">
                <span className="w-8 h-8 rounded-full bg-red-950 border border-red-500/40 flex items-center justify-center">
                  <XIcon className="w-4 h-4" />
                </span>
                This order was cancelled. Contact us if you think this is a mistake.
              </div>
            ) : (
              <ol className="grid grid-cols-1 md:grid-cols-5 gap-6">
                {STEPS.map((step, idx) => {
                  const done = idx <= currentStep;
                  const current = idx === currentStep;
                  return (
                    <li key={step.status} className="flex flex-col space-y-2" aria-current={current ? "step" : undefined}>
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${
                            done
                              ? "bg-gradient-to-tr from-orange-600 to-amber-500 text-white shadow-lg shadow-orange-600/40"
                              : "bg-stone-950 border border-stone-800 text-stone-500"
                          } ${current ? "ring-2 ring-orange-400/60 ring-offset-2 ring-offset-stone-900" : ""}`}
                        >
                          {done ? <CheckIcon className="w-4 h-4" /> : idx + 1}
                        </span>
                        <span className={`font-serif text-sm font-medium ${done ? "text-stone-100" : "text-stone-500"}`}>
                          {step.title}
                        </span>
                      </div>
                      <p className="text-xs text-stone-400 leading-relaxed pl-11">{step.desc}</p>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>

          {/* Items & summary */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-7 bg-stone-900/60 rounded-3xl p-6 border border-stone-800 space-y-4">
              <h5 className="font-serif text-sm font-medium text-stone-100 uppercase tracking-wider">Items</h5>
              <div className="divide-y divide-stone-800/80 text-xs">
                {order.items.map((item, i) => (
                  <div key={i} className="py-3 first:pt-0 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {item.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={item.image} alt="" className="w-10 h-10 rounded-lg object-cover bg-stone-950 border border-stone-800" />
                      ) : null}
                      <div className="min-w-0">
                        <div className="font-medium text-stone-100 truncate">{item.title}</div>
                        <div className="text-[11px] text-stone-400">
                          {item.quantity} × ৳{item.price.toLocaleString()}
                        </div>
                      </div>
                    </div>
                    <span className="font-serif text-sm text-amber-200 shrink-0">
                      ৳{(item.price * item.quantity).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-stone-800 text-xs space-y-1.5">
                <div className="flex justify-between text-stone-400">
                  <span>Subtotal</span>
                  <span className="text-stone-200">৳{order.pricing.subtotal.toLocaleString()}</span>
                </div>
                {order.pricing.discount ? (
                  <div className="flex justify-between text-emerald-400">
                    <span>Discount{order.pricing.promoCode ? ` (${order.pricing.promoCode})` : ""}</span>
                    <span>-৳{order.pricing.discount.toLocaleString()}</span>
                  </div>
                ) : null}
                <div className="flex justify-between text-stone-400">
                  <span>Delivery ({order.pricing.deliveryArea === "inside_dhaka" ? "Inside Dhaka" : "Outside Dhaka"})</span>
                  <span className="text-stone-200">৳{order.pricing.deliveryCharge.toLocaleString()}</span>
                </div>
                <div className="flex justify-between pt-1.5 border-t border-stone-800 font-serif text-sm text-amber-300">
                  <span>{order.paymentStatus === "paid" ? "Total Paid" : "Total To Pay"}</span>
                  <span>৳{order.payableAmount.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div className="md:col-span-5 bg-gradient-to-br from-orange-950/40 to-stone-950 rounded-3xl p-6 border border-orange-500/25 space-y-4 text-xs">
              <div>
                <span className="text-[10px] uppercase tracking-widest text-orange-400 font-semibold block">Payment</span>
                <p className="text-stone-200 font-medium mt-1 capitalize">
                  {order.paymentMethod === "cod" || !order.paymentMethod ? "Cash on Delivery" : order.paymentMethod} •{" "}
                  {order.paymentStatus}
                </p>
              </div>
              <ContactBlock />
            </div>
          </div>
        </div>
      )}

      {!order && <div className="max-w-md mx-auto bg-stone-900/60 rounded-3xl p-6 border border-stone-800 text-xs"><ContactBlock /></div>}
    </div>
  );
}

function ContactBlock() {
  return (
    <div className="space-y-2 text-stone-400">
      <span className="text-[10px] uppercase tracking-widest text-orange-400 font-semibold block">Need Help?</span>
      <div className="flex items-center gap-2">
        <PhoneIcon className="w-3.5 h-3.5 text-orange-400 shrink-0" />
        <a href="https://wa.me/8801904482088" target="_blank" rel="noopener noreferrer" className="hover:text-orange-400 transition-colors">
          +880 1904-482088 (WhatsApp)
        </a>
      </div>
      <div className="flex items-center gap-2">
        <MailIcon className="w-3.5 h-3.5 text-orange-400 shrink-0" />
        <a href="mailto:vyqen.tech@gmail.com" className="hover:text-orange-400 transition-colors">
          vyqen.tech@gmail.com
        </a>
      </div>
      <Link href="/contact" className="text-orange-400 hover:text-orange-300 font-medium inline-flex items-center gap-1 pt-1">
        Change address or cancel order &rarr;
      </Link>
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="text-center py-24 text-stone-400">Loading…</div>}>
      <TrackOrderContent />
    </Suspense>
  );
}
