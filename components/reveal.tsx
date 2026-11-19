"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/** Rises a block into view as it scrolls up from below the fold.
 *
 *  Nothing is hidden in the server HTML, so the page is complete without
 *  JavaScript and before it runs. After load, only blocks still below the
 *  fold wait (data-reveal="pending"). One that then comes up from the bottom
 *  edge rises in; one that lands mid-screen, from a nav jump such as #why or
 *  a fast fling, is simply there. A section is never blank when you arrive
 *  at it, and nothing on screen at load ever animates (titles included).
 *  Reduced motion: never hidden. */
export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;

    el.dataset.reveal = "pending";
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const fromBelow = entry.boundingClientRect.top > window.innerHeight * 0.6;
      el.dataset.reveal = fromBelow ? "in" : "shown";
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Staggers stay short (30 to 80ms steps) and never add up past 160ms.
  const style = delay
    ? ({ "--reveal-delay": `${Math.min(delay, 160)}ms` } as CSSProperties)
    : undefined;

  return (
    <div ref={ref} className={`reveal ${className}`} style={style}>
      {children}
    </div>
  );
}
