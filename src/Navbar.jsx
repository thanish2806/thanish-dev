import React, { useState, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { useTheme } from "./ThemeContext.jsx";
import { scrollToTarget } from "./Hooks/useSmoothScroll.js";
import myLogoIcon from "./assets/images/my-logo-icon.svg";
import "./Navbar.css";

const Navbar = ({ toggleMenu }) => {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const isCaseStudyPage = location.pathname !== "/";

  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileOpen) {
      document.body.style.overflow = "hidden";
      const handleKeyDown = (e) => {
        if (e.key === "Escape") setIsMobileOpen(false);
      };
      window.addEventListener("keydown", handleKeyDown);
      return () => {
        document.body.style.overflow = "";
        window.removeEventListener("keydown", handleKeyDown);
      };
    } else {
      document.body.style.overflow = "";
    }
  }, [isMobileOpen]);

  const handleBrandClick = (e) => {
    e.preventDefault();
    if (isCaseStudyPage) {
      navigate("/");
    } else {
      scrollToTarget(0);
    }
    setIsMobileOpen(false);
  };

  const handleCaseStudiesClick = (e) => {
    e.preventDefault();
    setIsMobileOpen(false);
    if (isCaseStudyPage) {
      navigate("/");
      setTimeout(() => scrollToTarget("#case-studies", -20), 120);
    } else {
      scrollToTarget("#case-studies", -20);
    }
  };

  const handleExperimentsClick = (e) => {
    e.preventDefault();
    setIsMobileOpen(false);
    if (isCaseStudyPage) {
      navigate("/");
      setTimeout(() => scrollToTarget("#experiments", -20), 120);
    } else {
      scrollToTarget("#experiments", -20);
    }
  };

  const handleContactClick = (e) => {
    e.preventDefault();
    setIsMobileOpen(false);
    if (toggleMenu) toggleMenu();
  };

  return (
    <>
      <header className={`main-navigation ${isScrolled ? "nav-scrolled" : ""}`}>
        <div className="nav-content">
          {/* Brand Logo Emblem */}
          <a
            href="/"
            onClick={handleBrandClick}
            className="nav-logo"
            aria-label="Thanish Dev Portfolio"
          >
            <img
              src={myLogoIcon}
              alt="Thanish Logo"
              className="nav-logo-icon"
              width="32"
              height="32"
            />
            <span className="brand-name">THANISH</span>
          </a>

          {/* Desktop Nav Links */}
          <ul className="nav-links">
            {isCaseStudyPage ? (
              <li>
                <Link to="/" className="nav-link-item back-home-link">
                  <span className="back-arrow" aria-hidden="true">←</span> Turn Back Home
                </Link>
              </li>
            ) : (
              <>
                <li>
                  <a
                    href="#case-studies"
                    onClick={handleCaseStudiesClick}
                    className="nav-link-item"
                  >
                    Case Studies
                  </a>
                </li>
                <li>
                  <a
                    href="#experiments"
                    onClick={handleExperimentsClick}
                    className="nav-link-item"
                  >
                    Experiments
                  </a>
                </li>
              </>
            )}

            <li>
              <button
                type="button"
                onClick={handleContactClick}
                className="nav-link-item nav-btn-contact"
              >
                Contact
              </button>
            </li>

            {/* Riccardo Zanutta Style Half-Moon Theme Switcher */}
            <li>
              <button
                type="button"
                onClick={toggleTheme}
                className="nav-theme-btn"
                aria-label={`Switch theme to ${theme === "dark" ? "light" : "dark"}`}
              >
                <svg viewBox="0 0 285.919 285.919" width="18" height="18" fill="currentColor">
                  <path d="M142.959 0C64.131 0 0 64.132 0 142.96s64.131 142.959 142.959 142.959 142.96-64.131 142.96-142.959S221.787 0 142.959 0zm0 260.919V25c65.043 0 117.96 52.917 117.96 117.96 0 65.043-52.917 117.959-117.96 117.959z" />
                </svg>
              </button>
            </li>
          </ul>

          {/* Animated 3-Bar Hamburger Trigger */}
          <div
            className={`nav-toggle ${isMobileOpen ? "is-active" : ""}`}
            onClick={() => setIsMobileOpen((prev) => !prev)}
            role="button"
            tabIndex={0}
            aria-label="Toggle navigation menu"
          >
            <span className="menu-trigger">
              <i className="menu-trigger-bar top" />
              <i className="menu-trigger-bar middle" />
              <i className="menu-trigger-bar bottom" />
            </span>
          </div>
        </div>
      </header>

      {/* Fullscreen Mobile Drawer */}
      <div
        className={`mobile-menu-drawer ${isMobileOpen ? "is-open" : ""}`}
        aria-hidden={!isMobileOpen}
      >
        <div className="mobile-menu-content">
          <ul className="mobile-nav-links">
            <li>
              <a href="/" onClick={handleBrandClick}>
                Home
              </a>
            </li>
            <li>
              <a href="#case-studies" onClick={handleCaseStudiesClick}>
                Case Studies
              </a>
            </li>
            <li>
              <a href="#experiments" onClick={handleExperimentsClick}>
                Experiments
              </a>
            </li>
            <li>
              <button
                type="button"
                onClick={handleContactClick}
                className="mobile-contact-btn"
              >
                Contact
              </button>
            </li>
          </ul>

          {/* Social Links Row */}
          <div className="mobile-social-stripe">
            <a href="https://github.com/thanish2806" target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
            <a href="https://linkedin.com/in/thanish" target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
            <a href="mailto:thanish2806@gmail.com">
              Email
            </a>
          </div>
        </div>
      </div>
    </>
  );
};

export default Navbar;
