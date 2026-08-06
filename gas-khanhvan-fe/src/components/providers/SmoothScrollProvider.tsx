"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/router";
import Lenis from "lenis";

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

function scrollPageToTop(lenis?: Lenis | null) {
  if (lenis) {
    // Lenis owns the scroll — native window.scrollTo is ignored / overridden
    lenis.scrollTo(0, { immediate: true });
  }
  window.scrollTo(0, 0);
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}

export default function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    // Lighter on mobile / reduced-motion — heavy smooth scroll felt laggy with grids
    const prefersReduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isCoarse =
      typeof window !== "undefined" &&
      window.matchMedia("(pointer: coarse)").matches;

    if (prefersReduce) {
      return;
    }

    const lenis = new Lenis({
      duration: isCoarse ? 0.7 : 0.9,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: !isCoarse,
      touchMultiplier: 1,
    });
    lenisRef.current = lenis;
    window.__lenis = lenis;

    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
      lenisRef.current = null;
      if (window.__lenis === lenis) delete window.__lenis;
    };
  }, []);

  // Scroll to top on every client navigation (product card → PDP, etc.)
  useEffect(() => {
    const onStart = () => scrollPageToTop(lenisRef.current);
    const onDone = () => {
      scrollPageToTop(lenisRef.current);
      // one more frame after paint (images/layout)
      requestAnimationFrame(() => scrollPageToTop(lenisRef.current));
    };

    router.events.on("routeChangeStart", onStart);
    router.events.on("routeChangeComplete", onDone);
    router.events.on("hashChangeComplete", onDone);

    return () => {
      router.events.off("routeChangeStart", onStart);
      router.events.off("routeChangeComplete", onDone);
      router.events.off("hashChangeComplete", onDone);
    };
  }, [router.events]);

  return <>{children}</>;
}
