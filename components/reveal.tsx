"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Fades its children in once. `section` staggers them instead, and draws a .section-rule. Server HTML is visible, so nothing stays hidden if this never runs. */
export function Reveal({ children, className, section }: { children: ReactNode; className?: string; section?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window) || el.getBoundingClientRect().top < window.innerHeight) return;
    const state = section ? "enter" : "reveal"; // separate names, so a section does not start the drawings inside it
    el.dataset[state] = "wait";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return;
        el.dataset[state] = "in";
        observer.disconnect();
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      delete el.dataset[state];
    };
  }, [section]);

  return <div ref={ref} className={className}>{children}</div>;
}
