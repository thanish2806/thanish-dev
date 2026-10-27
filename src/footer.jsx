import React from "react";
import { scrollToTarget } from "./Hooks/useSmoothScroll.js";
import myLogoIcon from "./assets/images/my-logo-icon.svg";
import "./footer.css";

function Footer() {
  const handleScrollTop = (e) => {
    e.preventDefault();
    scrollToTarget(0);
  };

  return (
    <footer className="main-footer" aria-label="Footer Colophon">
      <div className="footer-inner-content">
        {/* Back to Top Indicator */}
        <button
          type="button"
          onClick={handleScrollTop}
          className="footer-top-btn"
          aria-label="Scroll back to top"
        >
          <span className="the-arrow arrow-up" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="19" x2="12" y2="5"></line>
              <polyline points="5 12 12 5 19 12"></polyline>
            </svg>
          </span>
          <span className="top-label">Top</span>
        </button>

        {/* Centered Brand Emblem */}
        <div className="footer-brand-area">
          <img
            src={myLogoIcon}
            alt="Thanish Logo"
            className="footer-logo-icon"
            width="44"
            height="44"
          />
          <span className="footer-brand-name">THANISH</span>
          <p className="footer-brand-subtitle">
            Interactive Front-End Developer &amp; UI Architect
          </p>
        </div>

        {/* Social Links Row */}
        <ul className="footer-social-row">
          <li>
            <a
              href="https://github.com/thanish2806"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub Profile"
            >
              GitHub
            </a>
          </li>
          <li>
            <a
              href="https://www.linkedin.com/in/thanish-dev"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn Profile"
            >
              LinkedIn
            </a>
          </li>
          <li>
            <a
              href="https://codepen.io/Thanish2806"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="CodePen Profile"
            >
              CodePen
            </a>
          </li>
          <li>
            <a
              href="mailto:thanishdeveloper@gmail.com"
              aria-label="Email Thanish"
            >
              Email
            </a>
          </li>
        </ul>

        {/* Colophon & Copyright */}
        <div className="footer-colophon">
          <p className="copyright-text">
            &copy; {new Date().getFullYear()} THANISH. All Rights Reserved. Engineered with React 19, GSAP &amp; Lenis.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
