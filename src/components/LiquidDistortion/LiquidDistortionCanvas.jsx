import React, { useEffect, useRef, useState } from "react";
import { getScrollVelocity } from "../../Hooks/useSmoothScroll.js";
import { initMouseTracker, destroyMouseTracker, updateMousePhysics } from "../../services/mouseTracker.js";
import "./LiquidDistortion.css";

// Vertex shader: Fullscreen clip-space quad
const VERTEX_SHADER_SOURCE = `
  attribute vec2 a_position;
  varying vec2 v_uv;
  void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

// Fragment shader: Fluid wave interference, cursor kinetic wake, scroll displacement & liquid caustics
const FRAGMENT_SHADER_SOURCE = `
  precision highp float;

  varying vec2 v_uv;
  uniform float u_time;
  uniform vec2 u_resolution;
  uniform vec2 u_mouse;
  uniform vec2 u_mouse_velocity;
  uniform float u_scroll_velocity;
  uniform float u_intensity;

  // Domain warping wave synthesis
  vec2 fluidWave(vec2 uv, float t) {
    vec2 p = uv * 3.2;
    float w1 = sin(p.x * 2.2 + t * 0.75) + cos(p.y * 2.8 - t * 0.65);
    float w2 = sin(p.y * 3.8 + t * 1.1) + cos(p.x * 3.2 - t * 0.85);
    return vec2(w1, w2) * 0.032;
  }

  void main() {
    vec2 aspect = vec2(u_resolution.x / u_resolution.y, 1.0);

    // 1. Mouse Interaction (Kinetic Ripple & Wake)
    vec2 mouseDelta = (v_uv - u_mouse) * aspect;
    float mouseDist = length(mouseDelta);
    float mouseSpeed = length(u_mouse_velocity);
    
    // Wave ripple propagating outward
    float ripple = sin(mouseDist * 28.0 - u_time * 5.5) * exp(-mouseDist * 4.2);
    vec2 mouseWake = normalize(mouseDelta + 0.0001) * ripple * (0.035 + mouseSpeed * 0.12);

    // 2. Scroll Velocity Fluid Melting & Directional Cascade
    float scrollWave = sin(v_uv.x * 14.0 + u_time * 2.2) * u_scroll_velocity * 0.055;
    float scrollStretch = cos(v_uv.y * 9.0 + u_scroll_velocity * 1.8) * u_scroll_velocity * 0.045;
    vec2 scrollFlow = vec2(scrollWave * 0.45, scrollWave + scrollStretch);

    // 3. Composite Warped Domain
    vec2 warpedUV = v_uv + (fluidWave(v_uv, u_time) + mouseWake + scrollFlow) * u_intensity;

    // 4. Caustic Light Reflections
    float c1 = sin(warpedUV.x * 16.0 + u_time * 0.8) * cos(warpedUV.y * 16.0 - u_time * 0.75);
    float c2 = cos(warpedUV.x * 30.0 - u_time * 1.2) * sin(warpedUV.y * 26.0 + u_time * 1.1);
    float caustic = pow(clamp(c1 * c2 + 0.5, 0.0, 1.0), 3.2) * 1.6;

    // 5. High-Craft Editorial Color Palette
    // Deep obsidian tone
    vec3 colBase = vec3(0.04, 0.045, 0.065);
    // Vibrant Ember Red-Orange (#f06449)
    vec3 colEmber = vec3(0.941, 0.392, 0.286);
    // Electric Cobalt Blue (#235aa6)
    vec3 colCobalt = vec3(0.137, 0.353, 0.651);

    // Dynamic wave gradient blends
    float emberBlend = clamp(sin(warpedUV.x * 3.8 + u_time * 0.5) * 0.5 + 0.5 + (u_scroll_velocity * 0.15), 0.0, 1.0);
    float cobaltBlend = clamp(cos(warpedUV.y * 3.8 - u_time * 0.6) * 0.5 + 0.5 - (u_scroll_velocity * 0.15), 0.0, 1.0);

    vec3 color = mix(colBase, colCobalt, cobaltBlend * 0.38);
    color = mix(color, colEmber, emberBlend * 0.34);

    // Mouse proximity luminance glow
    float mouseGlow = exp(-mouseDist * 3.8) * (0.18 + mouseSpeed * 0.45);
    color += colEmber * mouseGlow * 0.55;
    color += colCobalt * (1.0 - mouseGlow) * 0.12;

    // Fluid specular highlights
    color += vec3(caustic * 0.22);

    // Refined ambient alpha for subtle editorial depth
    float alpha = clamp(0.24 + caustic * 0.14 + mouseGlow * 0.35 + abs(u_scroll_velocity) * 0.2, 0.12, 0.68);

    gl_FragColor = vec4(color, alpha);
  }
`;

function createShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn("Shader compilation error:", gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl, vertShader, fragShader) {
  const program = gl.createProgram();
  gl.attachShader(program, vertShader);
  gl.attachShader(program, fragShader);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn("Program link error:", gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

export function LiquidDistortionCanvas() {
  const canvasRef = useRef(null);
  const [isSupported, setIsSupported] = useState(true);

  useEffect(() => {
    // Respect reduced motion
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      setIsSupported(false);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    // Initialize WebGL context with alpha and power-saving attributes
    const gl =
      canvas.getContext("webgl", { alpha: true, antialias: false, powerPreference: "high-performance" }) ||
      canvas.getContext("experimental-webgl", { alpha: true, antialias: false });

    if (!gl) {
      setIsSupported(false);
      return;
    }

    // Compile Shaders
    const vertShader = createShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SOURCE);
    const fragShader = createShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SOURCE);
    if (!vertShader || !fragShader) {
      setIsSupported(false);
      return;
    }

    const program = createProgram(gl, vertShader, fragShader);
    if (!program) {
      setIsSupported(false);
      return;
    }

    gl.useProgram(program);

    // Fullscreen quad buffer
    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([
        -1.0, -1.0,
         1.0, -1.0,
        -1.0,  1.0,
        -1.0,  1.0,
         1.0, -1.0,
         1.0,  1.0,
      ]),
      gl.STATIC_DRAW
    );

    const positionLocation = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

    // Look up uniforms
    const uTimeLoc = gl.getUniformLocation(program, "u_time");
    const uResolutionLoc = gl.getUniformLocation(program, "u_resolution");
    const uMouseLoc = gl.getUniformLocation(program, "u_mouse");
    const uMouseVelocityLoc = gl.getUniformLocation(program, "u_mouse_velocity");
    const uScrollVelocityLoc = gl.getUniformLocation(program, "u_scroll_velocity");
    const uIntensityLoc = gl.getUniformLocation(program, "u_intensity");

    // Initialize mouse tracker
    initMouseTracker();

    // Resize handler capping devicePixelRatio to 1.75 to prevent 4K fill-rate drops
    const handleResize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const width = Math.max(300, window.innerWidth);
      const height = Math.max(300, window.innerHeight);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    handleResize();
    window.addEventListener("resize", handleResize, { passive: true });

    let animationId;
    let startTime = performance.now();

    // 60-120fps render loop
    const render = (now) => {
      const elapsedSeconds = (now - startTime) * 0.001;

      // Update mouse kinetics
      const mouse = updateMousePhysics();

      // Read current smoothed scroll velocity from Lenis
      const scrollVelocity = getScrollVelocity();

      // Set GPU uniforms
      gl.uniform1f(uTimeLoc, elapsedSeconds);
      gl.uniform2f(uResolutionLoc, canvas.width, canvas.height);
      gl.uniform2f(uMouseLoc, mouse.x, mouse.y);
      gl.uniform2f(uMouseVelocityLoc, mouse.vx, mouse.vy);
      gl.uniform1f(uScrollVelocityLoc, scrollVelocity);
      gl.uniform1f(uIntensityLoc, 1.0);

      // Render fullscreen quad
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      animationId = requestAnimationFrame(render);
    };

    animationId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", handleResize);
      destroyMouseTracker();

      if (gl) {
        gl.deleteBuffer(positionBuffer);
        gl.deleteProgram(program);
        gl.deleteShader(vertShader);
        gl.deleteShader(fragShader);
      }
    };
  }, []);

  if (!isSupported) {
    // Graceful fallback for reduced motion or non-WebGL clients
    return <div className="liquid-distortion-fallback" aria-hidden="true" />;
  }

  return (
    <canvas
      ref={canvasRef}
      className="liquid-distortion-canvas"
      aria-hidden="true"
    />
  );
}

export default LiquidDistortionCanvas;
