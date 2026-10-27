import React, { useEffect, useState, useRef, useCallback } from "react";
import { getLenisInstance } from "./Hooks/useSmoothScroll.js";
import "./CustomScrollbar.css";

export function CustomScrollbar() {
  const [thumbHeight, setThumbHeight] = useState(60);
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isTouch, setIsTouch] = useState(false);

  const trackRef = useRef(null);
  const thumbRef = useRef(null);
  const badgeRef = useRef(null);
  const hideTimeoutRef = useRef(null);
  const dragStartYRef = useRef(0);
  const dragStartScrollRef = useRef(0);
  const maxScrollRef = useRef(0);
  const progressRef = useRef(0);

  // Directly update thumb position at 120fps with zero React component re-renders
  const applyThumbTransform = useCallback((progress) => {
    progressRef.current = progress;
    if (!thumbRef.current) return;
    const winHeight = window.innerHeight;
    const availableTrack = Math.max(0, winHeight - 32 - thumbHeight);
    const translateY = Math.max(0, progress * availableTrack);

    thumbRef.current.style.transform = `translate3d(0, ${translateY.toFixed(2)}px, 0)`;

    if (badgeRef.current) {
      badgeRef.current.textContent = `${Math.round(progress * 100)}%`;
    }
  }, [thumbHeight]);

  // Recalculate dimensions
  const updateMetrics = useCallback(() => {
    if (typeof window === "undefined") return;

    const docHeight = document.documentElement.scrollHeight;
    const winHeight = window.innerHeight;
    const maxScroll = Math.max(1, docHeight - winHeight);
    maxScrollRef.current = maxScroll;

    const availableTrack = winHeight - 32;
    const computedThumbHeight = Math.max(
      40,
      Math.min(160, (winHeight / docHeight) * availableTrack)
    );
    setThumbHeight(computedThumbHeight);

    const currentScroll = window.scrollY || document.documentElement.scrollTop || 0;
    const progress = Math.min(1, Math.max(0, currentScroll / maxScroll));
    applyThumbTransform(progress);
  }, [applyThumbTransform]);

  // Show scrollbar on activity, then fade out after 1.8s
  const pingVisibility = useCallback(() => {
    setIsVisible(true);
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
    }
    hideTimeoutRef.current = setTimeout(() => {
      setIsVisible(false);
    }, 1800);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) {
      setIsTouch(true);
    }

    updateMetrics();

    let unsubscribeLenis = null;
    const pollForLenis = setInterval(() => {
      const lenis = getLenisInstance();
      if (lenis) {
        clearInterval(pollForLenis);
        const onLenisScroll = (e) => {
          applyThumbTransform(e.progress);
          pingVisibility();
        };
        lenis.on("scroll", onLenisScroll);
        unsubscribeLenis = () => lenis.off("scroll", onLenisScroll);
      }
    }, 100);

    const onNativeScroll = () => {
      if (!getLenisInstance()) {
        const currentScroll = window.scrollY || document.documentElement.scrollTop || 0;
        const progress = Math.min(
          1,
          Math.max(0, currentScroll / (maxScrollRef.current || 1))
        );
        applyThumbTransform(progress);
        pingVisibility();
      }
    };

    window.addEventListener("scroll", onNativeScroll, { passive: true });
    window.addEventListener("resize", updateMetrics);

    const onMouseMove = (e) => {
      if (window.innerWidth - e.clientX <= 50) {
        pingVisibility();
      }
    };
    window.addEventListener("mousemove", onMouseMove, { passive: true });

    return () => {
      clearInterval(pollForLenis);
      if (unsubscribeLenis) unsubscribeLenis();
      window.removeEventListener("scroll", onNativeScroll);
      window.removeEventListener("resize", updateMetrics);
      window.removeEventListener("mousemove", onMouseMove);
      if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
    };
  }, [updateMetrics, pingVisibility, applyThumbTransform]);

  // Handle Dragging
  const handleThumbMouseDown = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
    dragStartYRef.current = e.clientY;
    dragStartScrollRef.current = window.scrollY || document.documentElement.scrollTop || 0;
    document.body.classList.add("scrollbar-is-dragging");
  };

  useEffect(() => {
    if (!isDragging) return;

    const onMouseMove = (e) => {
      const deltaY = e.clientY - dragStartYRef.current;
      const winHeight = window.innerHeight;
      const availableTrack = winHeight - 32 - thumbHeight;
      if (availableTrack <= 0) return;

      const scrollDelta = (deltaY / availableTrack) * maxScrollRef.current;
      const targetScroll = Math.max(
        0,
        Math.min(maxScrollRef.current, dragStartScrollRef.current + scrollDelta)
      );

      const lenis = getLenisInstance();
      if (lenis) {
        lenis.scrollTo(targetScroll, { immediate: true });
      } else {
        window.scrollTo({ top: targetScroll, behavior: "instant" });
      }
    };

    const onMouseUp = () => {
      setIsDragging(false);
      document.body.classList.remove("scrollbar-is-dragging");
      pingVisibility();
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      document.body.classList.remove("scrollbar-is-dragging");
    };
  }, [isDragging, thumbHeight, pingVisibility]);

  // Click on Track to jump
  const handleTrackClick = (e) => {
    if (e.target === thumbRef.current || thumbRef.current?.contains(e.target)) return;
    const trackRect = trackRef.current?.getBoundingClientRect();
    if (!trackRect) return;

    const clickY = e.clientY - trackRect.top;
    const availableTrack = trackRect.height - thumbHeight;
    const targetProgress = Math.max(
      0,
      Math.min(1, (clickY - thumbHeight / 2) / availableTrack)
    );
    const targetScroll = targetProgress * maxScrollRef.current;

    const lenis = getLenisInstance();
    if (lenis) {
      lenis.scrollTo(targetScroll, {
        duration: 0.9,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
      });
    } else {
      window.scrollTo({ top: targetScroll, behavior: "smooth" });
    }
  };

  return (
    <>
      {!isTouch && (
        <aside
          ref={trackRef}
          className={`custom-scrollbar-dock ${
            isVisible || isHovered || isDragging ? "is-active" : ""
          } ${isDragging ? "is-dragging" : ""}`}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onClick={handleTrackClick}
          aria-label="Custom scroll controller"
          role="scrollbar"
          aria-valuenow={Math.round(progressRef.current * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className="custom-scrollbar-rail" />

          <div
            ref={thumbRef}
            className="custom-scrollbar-thumb"
            onMouseDown={handleThumbMouseDown}
            style={{
              height: `${thumbHeight}px`,
            }}
          >
            <div className="thumb-core-pill" />

            <div
              className={`thumb-percentage-badge ${
                isHovered || isDragging ? "show-badge" : ""
              }`}
            >
              <span ref={badgeRef} className="badge-percent-num">0%</span>
            </div>
          </div>
        </aside>
      )}
    </>
  );
}

export default CustomScrollbar;
