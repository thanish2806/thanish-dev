import { useEffect, useRef } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Singleton reference for external triggers (e.g. scrollTo)
let globalLenisInstance = null;
let currentScrollVelocity = 0;
let targetScrollVelocity = 0;

export function getLenisInstance() {
  return globalLenisInstance;
}

/**
 * Returns the smoothed, normalized scroll velocity for WebGL shaders & physics.
 * Normalized range roughly -2.0 to 2.0.
 */
export function getScrollVelocity() {
  return currentScrollVelocity;
}

export function scrollToTarget(target, offset = 0) {
  if (globalLenisInstance) {
    globalLenisInstance.scrollTo(target, {
      offset,
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // expo.out
    });
  } else {
    const el = typeof target === "string" ? document.querySelector(target) : target;
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }
}

export function useSmoothScroll() {
  const lenisRef = useRef(null);

  useEffect(() => {
    // Respect reduced motion preference
    if (
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    // Configure GSAP ticker for 120Hz high refresh rate displays
    gsap.ticker.fps(120);
    gsap.ticker.lagSmoothing(500, 33);

    // Initialize Lenis with 120fps sub-pixel lerp interpolation
    const lenis = new Lenis({
      lerp: 0.088, // Sub-pixel lerp step executed every 8.3ms on 120Hz displays
      smoothWheel: true,
      syncTouch: false,
      syncTouchLerp: 0.1,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.5,
      autoRaf: false, // Driven synchronously by 120fps GSAP ticker
      infinite: false,
    });

    lenisRef.current = lenis;
    globalLenisInstance = lenis;

    // Listen to Lenis scroll and capture normalized scroll velocity
    lenis.on("scroll", (e) => {
      ScrollTrigger.update();
      const rawVelocity = e.velocity || 0;
      targetScrollVelocity = Math.max(-2.5, Math.min(2.5, rawVelocity * 0.08));
    });

    // 120fps RAF synchronization loop
    const updateTicker = (time) => {
      lenis.raf(time * 1000);

      // Smooth velocity interpolation for shaders
      currentScrollVelocity += (targetScrollVelocity - currentScrollVelocity) * 0.18;
      targetScrollVelocity *= 0.90;
    };

    gsap.ticker.add(updateTicker);

    return () => {
      lenis.destroy();
      gsap.ticker.remove(updateTicker);
      lenisRef.current = null;
      globalLenisInstance = null;
      currentScrollVelocity = 0;
      targetScrollVelocity = 0;
    };
  }, []);

  return lenisRef;
}

export default useSmoothScroll;
