/**
 * Mouse Tracking & Kinetic Velocity Service
 * Provides smoothed normalized cursor position and velocity vectors for WebGL shaders.
 */

let mouseState = {
  // Normalized coordinates [0, 1] with WebGL UV origin (bottom-left = 0,0)
  x: 0.5,
  y: 0.5,
  // Normalized velocity vector [-1, 1]
  vx: 0,
  vy: 0,
  // Speed scalar [0, 1]
  speed: 0,
  isHovering: false,
};

let rawMouse = {
  x: window.innerWidth * 0.5,
  y: window.innerHeight * 0.5,
  prevX: window.innerWidth * 0.5,
  prevY: window.innerHeight * 0.5,
  vx: 0,
  vy: 0,
};

let isInitialized = false;

function handleMouseMove(e) {
  const currentX = e.clientX;
  const currentY = e.clientY;

  rawMouse.vx = (currentX - rawMouse.prevX) * 0.35;
  rawMouse.vy = (currentY - rawMouse.prevY) * 0.35;

  rawMouse.prevX = currentX;
  rawMouse.prevY = currentY;
  rawMouse.x = currentX;
  rawMouse.y = currentY;
  mouseState.isHovering = true;
}

function handleMouseLeave() {
  mouseState.isHovering = false;
  rawMouse.vx = 0;
  rawMouse.vy = 0;
}

export function initMouseTracker() {
  if (isInitialized || typeof window === "undefined") return;
  window.addEventListener("mousemove", handleMouseMove, { passive: true });
  document.addEventListener("mouseleave", handleMouseLeave);
  isInitialized = true;
}

export function destroyMouseTracker() {
  if (!isInitialized || typeof window === "undefined") return;
  window.removeEventListener("mousemove", handleMouseMove);
  document.removeEventListener("mouseleave", handleMouseLeave);
  isInitialized = false;
}

/**
 * Called once per animation frame to update smoothed lerp positions and velocities.
 */
export function updateMousePhysics() {
  const width = Math.max(1, window.innerWidth);
  const height = Math.max(1, window.innerHeight);

  // Target normalized position (Y inverted for standard WebGL UV space)
  const targetX = Math.max(0, Math.min(1, rawMouse.x / width));
  const targetY = Math.max(0, Math.min(1, 1.0 - rawMouse.y / height));

  // Lerp position (smooth lag behind cursor)
  mouseState.x += (targetX - mouseState.x) * 0.14;
  mouseState.y += (targetY - mouseState.y) * 0.14;

  // Normalized velocity
  const normVx = Math.max(-1, Math.min(1, rawMouse.vx / (width * 0.05)));
  const normVy = Math.max(-1, Math.min(1, -rawMouse.vy / (height * 0.05)));

  mouseState.vx += (normVx - mouseState.vx) * 0.12;
  mouseState.vy += (normVy - mouseState.vy) * 0.12;

  // Decay raw velocity if mouse stops moving
  rawMouse.vx *= 0.88;
  rawMouse.vy *= 0.88;

  mouseState.speed = Math.sqrt(mouseState.vx * mouseState.vx + mouseState.vy * mouseState.vy);

  return mouseState;
}

export function getMouseState() {
  return mouseState;
}
