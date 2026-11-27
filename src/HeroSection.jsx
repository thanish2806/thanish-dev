import React, { useRef, useEffect, useState } from "react";
import gsap from "gsap";
import { scrollToProjects } from "./scripts/scrollToProjects.js";
import SomeShapesPhysics from "./SomeShapesPhysics.jsx";
import HeroAvatarArt from "./HeroAvatarArt.jsx";
import "./HeroSection.css";

function HeroSection({ toggleMenu }) {
  const heroRef = useRef(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    // Check reduced motion
    const prefersReducedMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!prefersReducedMotion) {
      const ctx = gsap.context(() => {
        const tl = gsap.timeline({ defaults: { ease: "expo.out", duration: 1.2 } });

        tl.from(".hero-watermark", {
          opacity: 0,
          scale: 0.9,
          duration: 1.6,
        })
          .from(".text-mask-inner", {
            y: "110%",
            duration: 1.1,
            stagger: 0.15,
          }, "-=1.2")
          .from(".hero-intro-text", {
            opacity: 0,
            y: 20,
            duration: 0.9,
          }, "-=0.7")
          .from(".hero-cta-wrapper", {
            opacity: 0,
            y: 20,
            duration: 0.8,
          }, "-=0.6")
          .from(".hero-go-next", {
            opacity: 0,
            y: -15,
            duration: 0.8,
          }, "-=0.5");
      }, heroRef);

      return () => ctx.revert();
    }
  }, []);

  // Watermark subtle parallax
  const handleMouseMove = (e) => {
    if (typeof window === "undefined") return;
    const { clientX, clientY } = e;
    const x = (clientX / window.innerWidth - 0.5) * 35;
    const y = (clientY / window.innerHeight - 0.5) * 35;
    setMousePos({ x, y });
  };

  return (
    <header
      id="top"
      className="main-hero"
      ref={heroRef}
      onMouseMove={handleMouseMove}
      aria-label="Thanish - Interactive Front-End Developer"
    >
      {/* Interactive Physics Shapes Simulation */}
      <SomeShapesPhysics />

      {/* Illustrated Portrait Art (replaces T background) */}
      <div
        className="hero-watermark hero-avatar-watermark"
        style={{ transform: `translate3d(${mousePos.x * 0.35}px, ${mousePos.y * 0.35}px, 0)` }}
        aria-hidden="true"
      >
        <HeroAvatarArt />
      </div>

      {/* Main Content Area */}
      <div className="main-hero-text">
        <div className="hero-content-inner">
          {/* Masked Title Reveal */}
          <div className="text-loading-mask">
            <h1 className="main-hero-title text-mask-inner">THANISH</h1>
          </div>

          {/* Masked Subtitle Reveal */}
          <div className="text-loading-mask subtitle-mask">
            <h2 className="main-hero-subtitle text-mask-inner">
              Interactive Front-End Developer
            </h2>
          </div>

          {/* Editorial Introduction */}
          <p className="hero-intro-text">
            Passionate about interaction design, motion physics, and clean architectural code.
            Turning complex ideas into bespoke digital experiences that feel as fast as they look.
          </p>

          {/* Call to action button */}
          <div className="hero-cta-wrapper">
            <button
              type="button"
              className="the-button call-to-button"
              onClick={toggleMenu}
              aria-label="Open About and Contact modal"
            >
              <span className="button-text">About &amp; Contact</span>
              <span className="button-icon" aria-hidden="true">
                <svg viewBox="0 0 16 16" fill="currentColor">
                  <path d="M8.293 2.293a1 1 0 0 1 1.414 0l5 5a1 1 0 0 1 0 1.414l-5 5a1 1 0 0 1-1.414-1.414L11.586 9H2a1 1 0 1 1 0-2h9.586L8.293 3.707a1 1 0 0 1 0-1.414z" />
                </svg>
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Scroll Indicator */}
      <button
        type="button"
        className="hero-go-next"
        onClick={scrollToProjects}
        aria-label="Scroll to Case Studies"
      >
        <span className="go-next-label">Works</span>
        <span className="the-arrow arrow-down" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <polyline points="19 12 12 19 5 12"></polyline>
          </svg>
        </span>
      </button>
    </header>
  );
}

export default HeroSection;
