"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface NavbarProps {
  mode?: "home" | "try";
}

export function Navbar({ mode = "home" }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-30 transition-all duration-300 ease-out ${
        scrolled ? "pt-3 px-4 md:px-6" : "pt-0 px-0"
      }`}
    >
      <div
        className={`mx-auto flex items-center justify-between transition-all duration-300 ease-out bg-white/90 backdrop-blur-md ${
          scrolled
            ? "max-w-3xl h-14 px-5 rounded-full shadow-[0_4px_24px_rgba(0,0,0,0.07)] border border-black/8"
            : "max-w-6xl h-20 px-6 md:px-10 rounded-none border border-transparent"
        }`}
      >
        <Link
          href="/"
          className={`flex items-center gap-2.5 text-black no-underline font-semibold tracking-tight transition-all duration-300 ${
            scrolled ? "text-base" : "text-xl"
          }`}
        >
          <svg
            viewBox="0 0 48 40"
            fill="none"
            stroke="#000"
            strokeWidth="4.2"
            strokeLinejoin="round"
            className={`h-auto transition-all duration-300 ${
              scrolled ? "w-6" : "w-8"
            }`}
            aria-hidden="true"
          >
            <path
              d="M3 20 Q24 -4 45 20 Q24 44 3 20 Z"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <circle cx="24" cy="20" r="8" />
            <circle cx="24" cy="20" r="3" fill="#000" stroke="none" />
          </svg>
          <span>Ocunova</span>
        </Link>

        <div className="flex items-center gap-2.5">
          {mode === "home" ? (
            <Link
              href="/try"
              className={`inline-flex items-center gap-2 rounded-full border border-black/15 bg-white font-medium text-black hover:border-black/40 hover:bg-neutral-50 transition-all duration-300 ${
                scrolled ? "px-4 py-1.5 text-xs" : "px-5 py-2.5 text-sm"
              }`}
            >
              <span>Try it</span>
              <span aria-hidden="true">&rarr;</span>
            </Link>
          ) : (
            <Link
              href="/"
              className={`inline-flex items-center gap-2 rounded-full border border-black/15 bg-white font-medium text-black hover:border-black/40 hover:bg-neutral-50 transition-all duration-300 ${
                scrolled ? "px-4 py-1.5 text-xs" : "px-5 py-2.5 text-sm"
              }`}
            >
              <span aria-hidden="true">&larr;</span>
              <span>Back to Home</span>
            </Link>
          )}

          <button
            type="button"
            className={`rounded-full bg-black text-white font-medium hover:bg-neutral-800 transition-all duration-300 cursor-pointer ${
              scrolled ? "px-4 py-1.5 text-xs" : "px-5 py-2.5 text-sm"
            }`}
          >
            Sign up
          </button>
        </div>
      </div>
    </header>
  );
}
