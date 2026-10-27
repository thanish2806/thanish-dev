import React, { useEffect, useState } from "react";
import "./loader.css";

const Loader = ({ onComplete }) => {
  const [isExiting, setIsExiting] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    // Check reduced motion preference
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      if (onComplete) onComplete();
      setIsFinished(true);
      return;
    }

    // Lock body scroll during initial load
    document.body.style.overflow = "hidden";

    // Play logo entrance & assembly animation for 1.4s, then trigger exit wipe
    const exitTimer = setTimeout(() => {
      setIsExiting(true);
      document.body.style.overflow = "";
      if (onComplete) onComplete();
    }, 1450);

    // Unmount after curtain transition finishes
    const finishTimer = setTimeout(() => {
      setIsFinished(true);
    }, 2350);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(finishTimer);
      document.body.style.overflow = "";
    };
  }, [onComplete]);

  if (isFinished) return null;

  return (
    <div
      className={`site-loader-overlay ${isExiting ? "is-exiting" : ""}`}
      aria-label="Site Loading"
      aria-hidden={isFinished}
    >
      {/* Secondary layered curtain backdrop (Cobalt Accent) */}
      <div className="loader-curtain-after" />

      {/* Primary curtain surface (Obsidian Theme) */}
      <div className="loader-curtain-main">
        {/* Ambient Radial Flare */}
        {/* <div className="loader-ambient-glow" aria-hidden="true" /> */}

        <div className="loader-center-content">
          {/* Only the Animated Brand Logo Vector */}
          <svg
            className="loader-animated-logo"
            viewBox="0 0 500 500"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Thanish Logo"
          >
            <defs>
              {/* Red/Orange Aerodynamic Gradient */}
              <linearGradient id="loaderLogoRedGrad" x1="0%" y1="10%" x2="100%" y2="60%">
                <stop offset="0%" stopColor="#3b0000" />
                <stop offset="25%" stopColor="#8a0808" />
                <stop offset="55%" stopColor="#dd1d1d" />
                <stop offset="85%" stopColor="#ef3636" />
                <stop offset="100%" stopColor="#f06449" />
              </linearGradient>

              {/* Electric Blue / Cobalt Gradient */}
              <linearGradient id="loaderLogoBlueGrad" x1="10%" y1="0%" x2="70%" y2="100%">
                <stop offset="0%" stopColor="#020933" />
                <stop offset="30%" stopColor="#071e6c" />
                <stop offset="65%" stopColor="#0f3cb5" />
                <stop offset="100%" stopColor="#235aa6" />
              </linearGradient>

              {/* Sleek Elevation Drop Shadow */}
              <filter id="loaderLogoShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="8" stdDeviation="14" floodColor="#f06449" floodOpacity="0.45" />
              </filter>
            </defs>

            <g className="logo-animated-group" filter="url(#loaderLogoShadow)">
              {/* Red Aerodynamic Upper Wing */}
              <path
                className="logo-wing-red"
                d="M 24 108 C 140 58, 320 54, 476 104 L 364 246 L 418 126 C 310 98, 160 105, 24 108 Z"
                fill="url(#loaderLogoRedGrad)"
              />

              {/* Blue Dynamic Monogram Chevron */}
              <path
                className="logo-chevron-blue"
                d="M 124 122 C 220 125, 335 142, 376 172 L 226 432 L 232 182 L 258 350 L 344 182 C 290 152, 196 130, 124 122 Z"
                fill="url(#loaderLogoBlueGrad)"
              />
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
};

export default Loader;
