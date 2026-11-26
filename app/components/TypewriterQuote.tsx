"use client";

import { useEffect, useRef, useState } from "react";

interface TypewriterQuoteProps {
  text: string;
  speedMs?: number;
}

export function TypewriterQuote({
  text,
  speedMs = 22,
}: TypewriterQuoteProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [started, setStarted] = useState(false);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!started || count >= text.length) return;
    const timer = setTimeout(() => {
      setCount((c) => c + 1);
    }, speedMs);
    return () => clearTimeout(timer);
  }, [started, count, text.length, speedMs]);

  const done = count >= text.length;

  return (
    <div ref={ref} className="relative">
      {/* Reserve full height so layout doesn't jump while typing */}
      <blockquote
        aria-hidden="true"
        className="invisible font-['Space_Grotesk',sans-serif] text-xl sm:text-2xl md:text-[1.7rem] font-medium tracking-tight leading-relaxed"
      >
        &ldquo;{text}&rdquo;
      </blockquote>

      <blockquote className="absolute inset-0 font-['Space_Grotesk',sans-serif] text-xl sm:text-2xl md:text-[1.7rem] font-medium tracking-tight leading-relaxed text-[#111111]">
        &ldquo;{text.slice(0, count)}
        {!done && (
          <span className="inline-block w-[2px] h-[1em] align-middle bg-black ml-0.5 animate-pulse" />
        )}
        {done && <>&rdquo;</>}
      </blockquote>
    </div>
  );
}
