import React from "react";
import Link from "next/link";
import { MailIcon, PhoneIcon } from "./Icons";

export interface PolicySection {
  /** Stable React key; falls back to the title */
  key?: string;
  title: string;
  body: React.ReactNode;
}

interface PolicyPageProps {
  eyebrow: string;
  title: string;
  intro: string;
  updated?: string;
  sections: PolicySection[];
  /** Shown in place of the sections (loading / error / empty state) */
  status?: React.ReactNode;
}

const POLICY_LINKS = [
  { label: "Return Policy", href: "/return-policy" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms" },
];

export function PolicyPage({ eyebrow, title, intro, updated, sections, status }: PolicyPageProps) {
  return (
    <div className="relative overflow-hidden">
      <div className="absolute -top-40 -right-40 w-[480px] h-[480px] rounded-full bg-orange-600/10 blur-3xl pointer-events-none" />

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-12">
        {/* Header */}
        <header className="space-y-5">
          <span className="text-xs uppercase tracking-[0.35em] text-orange-400 font-semibold">{eyebrow}</span>
          <h1 className="font-serif text-4xl sm:text-6xl font-light text-stone-100 leading-tight tracking-tight">
            {title}
          </h1>
          <p className="text-base text-stone-300 font-light leading-relaxed max-w-2xl">{intro}</p>
          {updated && (
            <p className="text-[11px] uppercase tracking-widest text-stone-500">Last updated: {updated}</p>
          )}
          <div className="w-24 h-px bg-gradient-to-r from-orange-500 to-transparent" />
        </header>

        {/* Policy switcher */}
        <nav className="flex flex-wrap gap-2">
          {POLICY_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="px-4 py-2 rounded-full bg-stone-900/80 border border-stone-800 hover:border-orange-500/50 text-xs text-stone-300 hover:text-orange-300 transition-colors"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        {/* Sections */}
        <div className="space-y-4">
          {status}
          {!status && sections.map((s, i) => (
            <section
              key={s.key ?? s.title}
              className="relative rounded-2xl bg-stone-900/50 border border-stone-800 p-6 sm:p-8"
            >
              <div className="absolute top-0 left-6 right-6 h-px bg-gradient-to-r from-orange-500/70 via-amber-400/40 to-transparent" />
              <h2 className="font-serif text-xl text-stone-100 flex items-baseline gap-3">
                <span className="text-sm font-sans text-orange-400 tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {s.title}
              </h2>
              <div className="mt-3 text-sm text-stone-300 font-light leading-relaxed space-y-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 [&_li]:marker:text-orange-500">
                {s.body}
              </div>
            </section>
          ))}
        </div>

        {/* Contact */}
        <section className="rounded-3xl bg-gradient-to-br from-stone-900 via-stone-950 to-orange-950/60 border border-orange-500/30 p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="text-xs uppercase tracking-[0.35em] text-amber-300 font-semibold">Questions?</span>
            <p className="font-serif text-2xl text-stone-100 font-light">We&apos;re here to help.</p>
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
        </section>
      </div>
    </div>
  );
}
