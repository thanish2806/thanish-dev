import React, { useEffect, useRef } from "react";

// 8 High-Contrast Geometric Wireframe Shapes inspired by Riccardo Zanutta's signature aesthetic
const SHAPES_CONFIG = [
  {
    id: "circle-1",
    type: "circle",
    size: 64,
    stroke: "#f06449",
    strokeWidth: 7,
    initialPos: { top: "16%", left: "9%" },
    mass: 1.2,
    spring: 0.045,
    damping: 0.91,
    driftSpeedX: 0.0018,
    driftSpeedY: 0.0014,
    driftAmp: 16,
    phase: 0,
  },
  {
    id: "square-1",
    type: "square",
    size: 68,
    stroke: "#235aa6",
    strokeWidth: 8,
    initialPos: { top: "18%", right: "12%" },
    mass: 1.5,
    spring: 0.042,
    damping: 0.92,
    driftSpeedX: 0.0015,
    driftSpeedY: 0.0019,
    driftAmp: 18,
    phase: 1.2,
  },
  {
    id: "triangle-1",
    type: "triangle",
    size: 60,
    stroke: "#0FE851",
    strokeWidth: 7,
    initialPos: { top: "54%", left: "7%" },
    mass: 1.1,
    spring: 0.048,
    damping: 0.9,
    driftSpeedX: 0.002,
    driftSpeedY: 0.0016,
    driftAmp: 15,
    phase: 2.4,
  },
  {
    id: "cross-1",
    type: "cross",
    size: 64,
    stroke: "#ffda77",
    strokeWidth: 8,
    initialPos: { top: "64%", right: "14%" },
    mass: 1.3,
    spring: 0.044,
    damping: 0.91,
    driftSpeedX: 0.0017,
    driftSpeedY: 0.0021,
    driftAmp: 17,
    phase: 3.6,
  },
  {
    id: "circle-2",
    type: "circle",
    size: 52,
    stroke: "#6107EF",
    strokeWidth: 6,
    initialPos: { top: "80%", left: "20%" },
    mass: 0.95,
    spring: 0.052,
    damping: 0.89,
    driftSpeedX: 0.0022,
    driftSpeedY: 0.0018,
    driftAmp: 14,
    phase: 4.8,
  },
  {
    id: "square-2",
    type: "square",
    size: 50,
    stroke: "#ef3636",
    strokeWidth: 6,
    initialPos: { top: "12%", right: "32%" },
    mass: 1.0,
    spring: 0.048,
    damping: 0.91,
    driftSpeedX: 0.0019,
    driftSpeedY: 0.0023,
    driftAmp: 14,
    phase: 5.5,
  },
  {
    id: "triangle-2",
    type: "triangle",
    size: 56,
    stroke: "#f06449",
    strokeWidth: 6,
    initialPos: { top: "38%", right: "6%" },
    mass: 1.0,
    spring: 0.047,
    damping: 0.9,
    driftSpeedX: 0.0021,
    driftSpeedY: 0.0015,
    driftAmp: 16,
    phase: 0.8,
  },
  {
    id: "cross-2",
    type: "cross",
    size: 48,
    stroke: "#A79FFF",
    strokeWidth: 7,
    initialPos: { top: "32%", left: "22%" },
    mass: 0.95,
    spring: 0.05,
    damping: 0.9,
    driftSpeedX: 0.0023,
    driftSpeedY: 0.0019,
    driftAmp: 15,
    phase: 1.9,
  },
];

function SomeShapesPhysics() {
  const containerRef = useRef(null);
  const elementsRef = useRef([]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Check reduced motion
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Initialize physical bodies
    const bodies = SHAPES_CONFIG.map((cfg) => ({
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      rot: 0,
      vRot: 0,
      baseX: 0,
      baseY: 0,
      mass: cfg.mass,
      spring: cfg.spring,
      damping: cfg.damping,
      rotSpring: 0.035,
      rotDamping: 0.92,
      driftSpeedX: cfg.driftSpeedX,
      driftSpeedY: cfg.driftSpeedY,
      driftAmp: cfg.driftAmp,
      phase: cfg.phase,
    }));

    // Calculate anchor centers relative to container without layout thrashing
    const updateAnchors = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(300, rect.width);
      const h = Math.max(300, rect.height);

      SHAPES_CONFIG.forEach((cfg, i) => {
        let ax = 0;
        let ay = 0;

        if (cfg.initialPos.left !== undefined) {
          ax = (parseFloat(cfg.initialPos.left) / 100) * w;
        } else if (cfg.initialPos.right !== undefined) {
          ax = w - (parseFloat(cfg.initialPos.right) / 100) * w - cfg.size;
        }

        if (cfg.initialPos.top !== undefined) {
          ay = (parseFloat(cfg.initialPos.top) / 100) * h;
        } else if (cfg.initialPos.bottom !== undefined) {
          ay = h - (parseFloat(cfg.initialPos.bottom) / 100) * h - cfg.size;
        }

        bodies[i].baseX = ax + cfg.size / 2;
        bodies[i].baseY = ay + cfg.size / 2;
      });
    };

    updateAnchors();
    window.addEventListener("resize", updateAnchors, { passive: true });

    if (prefersReducedMotion) {
      // In reduced motion, simply keep static positions without ticker
      return () => {
        window.removeEventListener("resize", updateAnchors);
      };
    }

    // Mouse tracking state
    const mouse = {
      x: -9999,
      y: -9999,
      prevX: -9999,
      prevY: -9999,
      vx: 0,
      vy: 0,
      isInside: false,
    };

    const handleMouseMove = (e) => {
      const rect = container.getBoundingClientRect();
      const currentX = e.clientX - rect.left;
      const currentY = e.clientY - rect.top;

      if (!mouse.isInside) {
        mouse.x = currentX;
        mouse.y = currentY;
        mouse.prevX = currentX;
        mouse.prevY = currentY;
        mouse.vx = 0;
        mouse.vy = 0;
        mouse.isInside = true;
      } else {
        mouse.vx = (currentX - mouse.prevX) * 0.5;
        mouse.vy = (currentY - mouse.prevY) * 0.5;
        mouse.prevX = mouse.x;
        mouse.prevY = mouse.y;
        mouse.x = currentX;
        mouse.y = currentY;
      }
    };

    const handleMouseLeave = () => {
      mouse.isInside = false;
      mouse.x = -9999;
      mouse.y = -9999;
      mouse.vx = 0;
      mouse.vy = 0;
    };

    // Click impulse shockwave
    const handleClick = (e) => {
      const rect = container.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;

      elementsRef.current.forEach((el, i) => {
        if (!el) return;
        const body = bodies[i];
        const shapeCenterX = body.baseX + body.x;
        const shapeCenterY = body.baseY + body.y;

        const dx = shapeCenterX - clickX;
        const dy = shapeCenterY - clickY;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;

        if (dist < 500) {
          const power = Math.pow(1 - dist / 500, 1.5) * (45 / body.mass);
          body.vx += (dx / dist) * power;
          body.vy += (dy / dist) * power;
          body.vRot += ((dx - dy) / dist) * (power * 0.45);
        }
      });
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);
    window.addEventListener("click", handleClick);

    let animationId;
    let startTime = performance.now();

    // 60-120fps physics simulation loop (zero getBoundingClientRect calls)
    const tick = (now) => {
      const elapsed = now - startTime;

      // Decay mouse velocity
      mouse.vx *= 0.85;
      mouse.vy *= 0.85;

      elementsRef.current.forEach((el, i) => {
        if (!el) return;
        const body = bodies[i];

        // Current world center of shape
        const currentCenterX = body.baseX + body.x;
        const currentCenterY = body.baseY + body.y;

        // 1. Mouse Repulsion & Kinetic Impulse
        if (mouse.isInside) {
          const dx = currentCenterX - mouse.x;
          const dy = currentCenterY - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const repulsionRadius = 240;

          if (dist < repulsionRadius) {
            const proximity = 1 - dist / repulsionRadius;
            const force = Math.pow(proximity, 1.8) * (8.5 / body.mass);
            const nx = dx / dist;
            const ny = dy / dist;

            // Direct repulsion force
            body.vx += nx * force;
            body.vy += ny * force;

            // Velocity kick from mouse swipe
            body.vx += mouse.vx * proximity * (0.35 / body.mass);
            body.vy += mouse.vy * proximity * (0.35 / body.mass);

            // Torque / Angular Spin
            const torque = (nx * mouse.vy - ny * mouse.vx) * 0.25 + (nx - ny) * force * 0.08;
            body.vRot += torque / body.mass;
          }
        }

        // 2. Ambient Buoyancy / Natural Fluid Drift
        const targetDriftX = Math.sin(elapsed * body.driftSpeedX + body.phase) * body.driftAmp;
        const targetDriftY = Math.cos(elapsed * body.driftSpeedY + body.phase) * body.driftAmp;

        // 3. Hooke's Law Spring Force towards (targetDriftX, targetDriftY)
        const springFx = (targetDriftX - body.x) * body.spring;
        const springFy = (targetDriftY - body.y) * body.spring;
        const springRot = (0 - body.rot) * body.rotSpring;

        // 4. Integrate Velocities with Damping
        body.vx = (body.vx + springFx) * body.damping;
        body.vy = (body.vy + springFy) * body.damping;
        body.vRot = (body.vRot + springRot) * body.rotDamping;

        // 5. Integrate Positions
        body.x += body.vx;
        body.y += body.vy;
        body.rot += body.vRot;

        // 6. Apply GPU-accelerated Transform directly to DOM
        el.style.transform = `translate3d(${body.x.toFixed(2)}px, ${body.y.toFixed(2)}px, 0) rotate(${body.rot.toFixed(2)}deg)`;
      });

      animationId = requestAnimationFrame(tick);
    };

    animationId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", updateAnchors);
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("click", handleClick);
    };
  }, []);

  return (
    <div className="some-shapes" ref={containerRef} aria-hidden="true">
      {SHAPES_CONFIG.map((shape, index) => {
        const style = {
          position: "absolute",
          width: `${shape.size}px`,
          height: `${shape.size}px`,
          pointerEvents: "auto",
          cursor: "grab",
          willChange: "transform",
          ...shape.initialPos,
        };

        return (
          <div
            key={shape.id}
            ref={(el) => (elementsRef.current[index] = el)}
            className={`wireframe-shape wireframe-${shape.type}`}
            style={style}
          >
            {shape.type === "circle" && (
              <svg width="100%" height="100%" viewBox="0 0 70 70">
                <circle
                  fill="none"
                  stroke={shape.stroke}
                  strokeWidth={shape.strokeWidth}
                  strokeMiterlimit="10"
                  cx="35"
                  cy="35"
                  r="28"
                />
              </svg>
            )}

            {shape.type === "square" && (
              <svg width="100%" height="100%" viewBox="0 0 100 100">
                <rect
                  x="14"
                  y="14"
                  width="72"
                  height="72"
                  fill="none"
                  stroke={shape.stroke}
                  strokeWidth={shape.strokeWidth}
                />
              </svg>
            )}

            {shape.type === "triangle" && (
              <svg width="100%" height="100%" viewBox="0 0 70 70">
                <polygon
                  fill="none"
                  stroke={shape.stroke}
                  strokeWidth={shape.strokeWidth}
                  strokeMiterlimit="10"
                  points="14,56 35,18 56,56"
                />
              </svg>
            )}

            {shape.type === "cross" && (
              <svg width="100%" height="100%" viewBox="0 0 80 80">
                <line
                  x1="18"
                  y1="40"
                  x2="62"
                  y2="40"
                  stroke={shape.stroke}
                  strokeWidth={shape.strokeWidth}
                  strokeLinecap="round"
                />
                <line
                  x1="40"
                  y1="18"
                  x2="40"
                  y2="62"
                  stroke={shape.stroke}
                  strokeWidth={shape.strokeWidth}
                  strokeLinecap="round"
                />
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default SomeShapesPhysics;
