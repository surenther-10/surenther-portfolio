/**
 * Single tunable configuration file for the WebGL Curved Infinite Project Carousel.
 * Adjust these values directly to fine-tune curve bend, inertia, scaling & RGB shift.
 */
export const CAROUSEL_CONFIG = {
  // Vertex shader barrel curve intensity: worldY *= 1 + curveStrength * t * t
  curveStrength: 0.7,
  curveStrengthMobile: 0.28,
  // Normalized X start point where the curve begins bending (0.6 = flat across center 60%)
  curveThreshold: 0.6,

  // Smooth inertia lerp factor (lower = floatier, higher = snappier)
  lerp: 0.08,
  // Scale applied while dragging/scrolling quickly (eases back to 1.0 when settled)
  movingScale: 0.88,
  // Time (ms) after last scroll/drag before snapping nearest card to center
  snapDelay: 160,

  // Grid morph & filter transition tuning
  gridLerp: 0.1,
  filterFadeSpeed: 0.14,

  // Autoplay loop settings
  autoplayEnabled: true,
  autoplayHoldMs: 4000, // Preview slides up & plays for 4s
  autoplayResumeDelayMs: 5000, // Wait 5s after user stops interacting before resuming
  previewSlideMs: 420, // Slide-up / slide-down animation duration

  // Fragment shader red/blue edge chromatic aberration
  rgbShiftBase: 0.0022,
  rgbShiftVelocity: 0.0014,

  // Card layout proportions (16:10 landscape aspect ratio)
  cardWidthRatio: 0.25, // ~25% of viewport width on desktop (3 full + 2 partial visible)
  cardWidthRatioMobile: 0.76,
  cardAspect: 16 / 10,
  gapRatio: 0.022, // small gap relative to viewport width

  // Mesh subdivision for silky-smooth curved bending (no flat CSS tilt!)
  segments: 32,

  // Cap DPR for crisp 60fps rendering
  maxPixelRatio: 2,
};
