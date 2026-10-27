import React, { useRef, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./OpenSourceSection.css";

gsap.registerPlugin(ScrollTrigger);

const EXPERIMENTS = [
  {
    idx: "01",
    label: "EXPERIMENT",
    title: "CSS3 Orbital Physics Preloader",
    description: "Keyframe-driven orbital SVG physics engine designed with sub-millisecond execution.",
    link: "https://codepen.io/Thanish2806",
    color: "#f06449",
    iconType: "orbital",
  },
  {
    idx: "02",
    label: "WEB API",
    title: "Voice Speech Recognition HUD",
    description: "Voice-driven task navigation and real-time audio transcript parsing using Web Speech API.",
    link: "https://github.com/thanish2806",
    color: "#235aa6",
    iconType: "speech",
  },
  {
    idx: "03",
    label: "ARCHITECTURE",
    title: "Sliding Token Mode Switcher",
    description: "Zero-runtime CSS custom properties mode switch using cubic-bezier pill mechanics.",
    link: "https://github.com/thanish2806",
    color: "#ef3636",
    iconType: "tokens",
  },
  {
    idx: "04",
    label: "INTERACTIVE UI",
    title: "Tactile Mobile Reservation Flow",
    description: "Instant DOM feedback with spring-damped thumb-zone state machines for mobile touch.",
    link: "https://github.com/thanish2806",
    color: "#1c1d25",
    iconType: "reservation",
  },
];

function OpenSourceSection() {
  const sectionRef = useRef(null);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.from(".experiment-card", {
        opacity: 0,
        y: 40,
        stagger: 0.1,
        duration: 0.9,
        ease: "expo.out",
        scrollTrigger: {
          trigger: ".experiments-grid",
          start: "top 80%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="experiments"
      className="experiments-section"
      ref={sectionRef}
      aria-label="Experiments and Open Source"
    >
      {/* Anchor for legacy #opensource links */}
      <span id="opensource" style={{ position: "absolute", top: 0, visibility: "hidden" }} />

      <div className="experiments-inner-container">
        {/* Section Heading Area */}
        <div className="experiments-header-area">
          <h4 className="section-subtitle">Experiments &amp; Open Source</h4>
          <h2 className="section-title">Web is fun.</h2>
        </div>

        {/* 4-Card Responsive Grid */}
        <div className="experiments-grid">
          {EXPERIMENTS.map((item) => (
            <a
              key={item.idx}
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="experiment-card"
              aria-label={`Open ${item.title}`}
            >
              {/* Background Number Mask */}
              <div className="experiment-number-mask" aria-hidden="true">
                <span>{item.idx}</span>
              </div>

              {/* Animated Center Circle Preview */}
              <div className="experiment-circle">
                <div
                  className="experiment-circle-inner"
                  style={{ borderColor: item.color }}
                >
                  {item.iconType === "orbital" && (
                    <div className="preview-orbital">
                      <span className="dot dot-1" />
                      <span className="dot dot-2" />
                    </div>
                  )}
                  {item.iconType === "speech" && (
                    <div className="preview-speech">
                      <span className="wave wave-1" />
                      <span className="wave wave-2" />
                      <span className="wave wave-3" />
                    </div>
                  )}
                  {item.iconType === "tokens" && (
                    <div className="preview-tokens">
                      <div className="toggle-pill">
                        <div className="toggle-thumb" />
                      </div>
                    </div>
                  )}
                  {item.iconType === "reservation" && (
                    <div className="preview-reservation">
                      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                        <line x1="16" y1="2" x2="16" y2="6" />
                        <line x1="8" y1="2" x2="8" y2="6" />
                        <line x1="3" y1="10" x2="21" y2="10" />
                      </svg>
                    </div>
                  )}
                </div>
              </div>

              {/* Title & Eyebrow Area */}
              <div className="experiment-title-area">
                <div className="experiment-title-label">{item.label}</div>
                <h3 className="experiment-title">{item.title}</h3>
                <p className="experiment-desc">{item.description}</p>
              </div>

              {/* Bottom Action Hint */}
              <div className="experiment-action-area">
                <span className="experiment-action-btn">
                  Explore Lab →
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

export default OpenSourceSection;
