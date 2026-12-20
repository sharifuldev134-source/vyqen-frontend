"use client";

// Rendered in the visitor's browser, so the year rolls over on 1 January
// by itself, even if the page was built / cached last year.
export function CurrentYear() {
  return <span suppressHydrationWarning>{new Date().getFullYear()}</span>;
}
