"use client";

import { useSyncExternalStore } from "react";
import { MoonIcon, SunIcon } from "./Icons";

const STORAGE_KEY = "vyqen-theme";
const DARK_CLASS = "theme-dark";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

const getIsDark = () => document.documentElement.classList.contains(DARK_CLASS);
const getServerIsDark = () => false;

export function ThemeToggle() {
  const isDark = useSyncExternalStore(subscribe, getIsDark, getServerIsDark);

  const toggle = () => {
    const next = !isDark;
    document.documentElement.classList.toggle(DARK_CLASS, next);
    try {
      localStorage.setItem(STORAGE_KEY, next ? "dark" : "light");
    } catch {
      // storage unavailable (private mode etc.) — theme still switches for this visit
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className="p-2 sm:p-2.5 rounded-full text-stone-300 hover:text-orange-300 hover:bg-stone-850 transition-colors cursor-pointer"
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {isDark ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
    </button>
  );
}
