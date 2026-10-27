import React, { useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import nanalThumbnail from "./assets/Nanalcafe-Ui/nanalcafe-thumbnail.png";
import skillnestThumbnail from "./assets/images/Skillnest-Ui/skillnest User Interface Example.png";
import "./projects.css";

gsap.registerPlugin(ScrollTrigger);

// 3 Flagship Projects
const projectsData = [
  {
    id: "01",
    title: "Nanal Cafe",
    subtitle: "A modern, mobile-first digital flagship & ordering flow.",
    tags: ["React 19", "Mobile Ergonomics", "WebP Asset Pipeline"],
    route: "/nanalcafe-casestudy",
    bgImage: nanalThumbnail,
    align: "left",
  },
  {
    id: "02",
    title: "Skillnest",
    subtitle: "Adaptive e-learning ecosystem & distraction-free classroom.",
    tags: ["Design System", "CSS Architecture", "State Redux"],
    route: "/skillnest-casestudy",
    bgImage: skillnestThumbnail,
    align: "right",
  },
  {
    id: "03",
    title: "Tasqmate",
    subtitle: "Voice-driven smart task manager & productivity dashboard.",
    tags: ["ES6+", "Web Speech API", "LocalStorage CRUD"],
    route: "/tasqmate-casestudy",
    // We can use a stylized dark high-contrast generative card or SVG background for Tasqmate
    bgImage: null,
    isCustomBg: true,
    align: "left",
  },
];

function Projects() {
  const navigate = useNavigate();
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
      gsap.utils.toArray(".case-study-item").forEach((card) => {
        gsap.from(card, {
          y: 40,
          opacity: 0,
          duration: 1,
          ease: "expo.out",
          scrollTrigger: {
            trigger: card,
            start: "top 82%",
            toggleActions: "play none none none",
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="case-studies"
      className="case-studies-section"
      ref={sectionRef}
      aria-label="Case Studies and Selected Works"
    >
      {/* Anchor for legacy #projects links */}
      <span id="projects" style={{ position: "absolute", top: 0, visibility: "hidden" }} />

      <div className="case-studies-container">
        {/* Section Header */}
        <div className="section-header-area">
          <h4 className="section-subtitle">Case Studies</h4>
          <h2 className="section-title">Latest Works</h2>
        </div>

        {/* Case Studies List */}
        <div className="case-studies-list">
          {projectsData.map((project, index) => {
            const isEven = index % 2 === 1;

            return (
              <div
                key={project.id}
                className={`case-study-item ${isEven ? "case-study-even" : "case-study-odd"}`}
              >
                <div
                  className="case-study-card"
                  onClick={() => navigate(project.route)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      navigate(project.route);
                    }
                  }}
                  aria-label={`View ${project.title} Case Study`}
                >
                  {/* Background Image Container */}
                  <div className="case-study-bg-wrap">
                    {project.bgImage ? (
                      <div
                        className="case-study-bg"
                        style={{ backgroundImage: `url(${project.bgImage})` }}
                      />
                    ) : (
                      <div className="case-study-bg tasqmate-bg-art">
                        <div className="tasqmate-ambient-glow" />
                        <div className="tasqmate-wireframe-grid" />
                      </div>
                    )}
                    {/* Hover Darkening & Gradient Blue Overlay */}
                    <div className="case-study-hover-overlay" />
                  </div>

                  {/* Giant Corner Mask Number (01, 02, 03) */}
                  <div className="case-study-mask-number" aria-hidden="true">
                    <span className="number-back">{project.id}</span>
                  </div>

                  {/* Narrative Text Section */}
                  <div className="case-study-text-section">
                    <h5 className="case-study-subtitle">{project.subtitle}</h5>
                    <h3 className="case-study-title">{project.title}</h3>

                    {/* Tags */}
                    <div className="case-study-tags">
                      {project.tags.map((t) => (
                        <span key={t} className="case-study-tag">
                          {t}
                        </span>
                      ))}
                    </div>

                    {/* Signature Riccardo Zanutta Button */}
                    <div className="case-study-btn-wrapper">
                      <span className="the-button call-to-button">
                        <span className="button-text">Case Study</span>
                        <span className="button-icon" aria-hidden="true">
                          <svg viewBox="0 0 16 16" fill="currentColor">
                            <path d="M8.293 2.293a1 1 0 0 1 1.414 0l5 5a1 1 0 0 1 0 1.414l-5 5a1 1 0 0 1-1.414-1.414L11.586 9H2a1 1 0 1 1 0-2h9.586L8.293 3.707a1 1 0 0 1 0-1.414z" />
                          </svg>
                        </span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Projects;
