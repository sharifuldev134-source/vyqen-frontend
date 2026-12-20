import React from "react";

/** Simple page title used across inner pages (same look as the home section headings). */
export function PageHeader({
  eyebrow,
  title,
  highlight,
  desc,
  center = false,
  children,
}: {
  eyebrow: string;
  title: string;
  highlight?: string;
  desc?: string;
  center?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <header className={`relative space-y-3 ${center ? "text-center max-w-2xl mx-auto" : "max-w-3xl"}`}>
      <span className="text-[11px] uppercase tracking-[0.25em] text-orange-400 font-semibold">{eyebrow}</span>
      <h1 className="font-serif text-4xl sm:text-5xl font-light text-stone-100 tracking-tight leading-[1.1]">
        {title}
        {highlight && (
          <>
            {" "}
            <span className="italic font-normal bg-gradient-to-r from-orange-400 via-amber-300 to-orange-500 bg-clip-text text-transparent">
              {highlight}
            </span>
          </>
        )}
      </h1>
      {desc && (
        <p className={`text-sm sm:text-base text-stone-400 font-light leading-relaxed ${center ? "mx-auto max-w-xl" : "max-w-xl"}`}>
          {desc}
        </p>
      )}
      <div className={`w-16 h-px bg-gradient-to-r from-orange-500 to-transparent ${center ? "mx-auto" : ""}`} />
      {children}
    </header>
  );
}
