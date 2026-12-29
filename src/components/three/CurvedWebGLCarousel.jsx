import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { CAROUSEL_CONFIG } from '../../data/carouselConfig';
import { prefersReducedMotion } from '../../lib/gsapConfig';

const VERTEX_SHADER = `
  uniform float uScreenWidth;
  uniform float uCurveStrength;
  uniform float uCurveThreshold;
  uniform float uCardScale;
  uniform vec2 uOffset;

  varying vec2 vUv;
  varying float vEdgeFactor;

  void main() {
    vUv = uv;

    // Scale card around its local center (shrinks to ~0.88 while moving, settles at 1.0)
    vec3 localPos = position * uCardScale;
    vec4 worldPos = modelMatrix * vec4(localPos, 1.0);
    worldPos.xy += uOffset;

    // Exact lens curve formula:
    // nx = worldX / (screenWidth / 2)
    // t  = max((abs(nx) - 0.6) / 0.4, 0.0)
    // worldY *= 1.0 + curveStrength * t * t
    float nx = worldPos.x / max(uScreenWidth * 0.5, 1.0);
    float span = max(1.0 - uCurveThreshold, 0.001);
    float t = max((abs(nx) - uCurveThreshold) / span, 0.0);
    worldPos.y *= 1.0 + uCurveStrength * t * t;

    vEdgeFactor = t * t;

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const FRAGMENT_SHADER = `
  uniform sampler2D uTexture;
  uniform float uOpacity;
  uniform float uRgbBase;
  uniform float uRgbVel;
  uniform float uVelocity;
  uniform vec2 uTexScale;
  uniform float uCurveFade;

  varying vec2 vUv;
  varying float vEdgeFactor;

  void main() {
    // Aspect-preserving cover UV mapping inside the 16:10 plane
    vec2 centeredUv = (vUv - 0.5) * uTexScale + 0.5;
    vec2 safeUv = clamp(centeredUv, 0.001, 0.999);

    // Subtle red/blue chromatic aberration near edges, stronger when scrolling fast
    float edgeShift = uCurveFade * uRgbBase * vEdgeFactor;
    float velShift = uCurveFade * uRgbVel * clamp(abs(uVelocity), 0.0, 2.5) * (0.35 + vEdgeFactor);
    float shift = edgeShift + velShift;

    float r = texture2D(uTexture, clamp(safeUv + vec2(shift, 0.0), 0.001, 0.999)).r;
    float g = texture2D(uTexture, safeUv).g;
    float b = texture2D(uTexture, clamp(safeUv - vec2(shift, 0.0), 0.001, 0.999)).b;

    // Subtle rounded-corner anti-aliased clipping inside shader
    vec2 q = abs(vUv - 0.5) - vec2(0.5 - 0.032);
    float dist = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.032;
    float cornerAlpha = 1.0 - smoothstep(-0.004, 0.004, dist);

    // Faint edge border tint matching portfolio electric-purple theme
    float borderMask = smoothstep(-0.012, -0.003, dist) * cornerAlpha;
    vec3 col = mix(vec3(r, g, b), vec3(0.68, 0.48, 0.98), borderMask * 0.35);

    gl_FragColor = vec4(col, uOpacity * cornerAlpha);
  }
`;

function computeCoverScale(texW, texH, cardW, cardH) {
  if (!texW || !texH) return new THREE.Vector2(1, 1);
  const texAspect = texW / texH;
  const cardAspect = cardW / cardH;
  if (texAspect > cardAspect) {
    return new THREE.Vector2(cardAspect / texAspect, 1);
  }
  return new THREE.Vector2(1, texAspect / cardAspect);
}

/**
 * True Three.js WebGL Curved Infinite Carousel:
 * - OrthographicCamera (1 unit = 1 CSS px)
 * - 32×32 subdivided PlaneGeometry per card
 * - Exact vertex curve formula + fragment RGB edge shift
 * - Smooth morph between curved infinite strip and flat Grid View (curve eases to 0)
 * - Smooth filter crossfade + slide-in transition
 * - Wheel, trackpad, drag, swipe, arrow keys, inertia + nearest-card snap
 * - Off-screen video texture pausing support
 */
export default function CurvedWebGLCarousel({
  projects,
  filterKey = 'all',
  viewMode = 'carousel',
  onActiveChange,
  onMovingChange,
  onPreviewChange,
  onOpenProject,
  onCardSizeChange,
  onGridLayoutChange,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  const onActiveChangeRef = useRef(onActiveChange);
  const onMovingChangeRef = useRef(onMovingChange);
  const onPreviewChangeRef = useRef(onPreviewChange);
  const onOpenProjectRef = useRef(onOpenProject);
  const onCardSizeChangeRef = useRef(onCardSizeChange);
  const onGridLayoutChangeRef = useRef(onGridLayoutChange);
  const viewModeRef = useRef(viewMode);

  onActiveChangeRef.current = onActiveChange;
  onMovingChangeRef.current = onMovingChange;
  onPreviewChangeRef.current = onPreviewChange;
  onOpenProjectRef.current = onOpenProject;
  onCardSizeChangeRef.current = onCardSizeChange;
  onGridLayoutChangeRef.current = onGridLayoutChange;
  viewModeRef.current = viewMode;

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas || projects.length === 0) return undefined;

    const reduced = prefersReducedMotion();
    const dpr = Math.min(window.devicePixelRatio || 1, CAROUSEL_CONFIG.maxPixelRatio);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(dpr);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -100, 100);
    camera.position.z = 10;

    // Duplicate slots across at least 3 full cycles (min 9 slots) so the wrap seam
    // is always far outside the viewport in both forward and backward directions
    const minSlots = Math.max(9, projects.length * 3);
    const slotCount = Math.ceil(minSlots / projects.length) * projects.length;
    const textureLoader = new THREE.TextureLoader();

    // Create textures (supports image screenshots and optional looping video)
    const videoElements = [];
    const projectTextures = projects.map((proj) => {
      if (proj.video) {
        const vid = document.createElement('video');
        vid.src = proj.video;
        vid.muted = true;
        vid.loop = true;
        vid.playsInline = true;
        vid.crossOrigin = 'anonymous';
        vid.preload = 'metadata';
        vid.play().catch(() => {});
        videoElements.push(vid);
        const tex = new THREE.VideoTexture(vid);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        vid.addEventListener('loadedmetadata', () => updateCoverScales(), { once: true });
        return { tex, video: vid };
      }

      const src = proj.screenshots?.[0]?.src || '';
      const tex = textureLoader.load(src, () => {
        tex.needsUpdate = true;
        updateCoverScales();
      });
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      return { tex, video: null };
    });

    const segs = CAROUSEL_CONFIG.segments;
    const sharedGeo = new THREE.PlaneGeometry(1, 1, segs, segs);

    let vw = container.clientWidth || window.innerWidth;
    let vh = 520; // Canvas height (always >= 1.85x resting cardH in carousel mode)
    let cardW = 360;
    let cardH = 225;
    let gap = 28;
    let step = cardW + gap;
    let loopW = step * slotCount;

    // Grid target positions computed dynamically on resize
    let gridPositions = [];
    let gridCardW = 300;
    let gridCardH = 188;
    let gridTotalH = 440;

    const meshes = [];
    for (let i = 0; i < slotCount; i++) {
      const projIdx = i % projects.length;
      const isPrimary = i < projects.length;
      const mat = new THREE.ShaderMaterial({
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTexture: { value: projectTextures[projIdx].tex },
          uScreenWidth: { value: vw },
          uCurveStrength: { value: CAROUSEL_CONFIG.curveStrength },
          uCurveThreshold: { value: CAROUSEL_CONFIG.curveThreshold },
          uCardScale: { value: 1 },
          uOffset: { value: new THREE.Vector2(0, 0) },
          uOpacity: { value: 0 },
          uRgbBase: { value: CAROUSEL_CONFIG.rgbShiftBase },
          uRgbVel: { value: CAROUSEL_CONFIG.rgbShiftVelocity },
          uVelocity: { value: 0 },
          uCurveFade: { value: 1 },
          uTexScale: { value: new THREE.Vector2(1, 1) },
        },
      });
      const mesh = new THREE.Mesh(sharedGeo, mat);
      mesh.userData = { slotIndex: i, projIdx, isPrimary, x: 0, y: 0, w: cardW, h: cardH };
      scene.add(mesh);
      meshes.push(mesh);
    }

    const updateCoverScales = () => {
      meshes.forEach((mesh) => {
        const tex = mesh.material.uniforms.uTexture.value;
        const img = tex?.image;
        const iw = img?.naturalWidth || img?.videoWidth || img?.width || 16;
        const ih = img?.naturalHeight || img?.videoHeight || img?.height || 10;
        mesh.material.uniforms.uTexScale.value.copy(computeCoverScale(iw, ih, cardW, cardH));
      });
    };

    const computeGridLayout = () => {
      const cols = vw < 640 ? 1 : vw < 1024 ? 2 : Math.min(3, projects.length);
      const rows = Math.ceil(projects.length / cols);
      const padX = vw < 640 ? 32 : 84;
      const gGapX = vw < 640 ? 20 : 28;
      const gGapY = vw < 640 ? 36 : 44;

      const maxW = Math.min(vw - padX * 2, 1140);
      gridCardW = Math.max(180, Math.min(340, Math.floor((maxW - gGapX * (cols - 1)) / cols)));
      gridCardH = Math.round(gridCardW / CAROUSEL_CONFIG.cardAspect);

      const totalH = rows * gridCardH + (rows - 1) * gGapY;
      gridTotalH = Math.max(420, totalH + 100);
      const startY = totalH * 0.5 - gridCardH * 0.5 + 12;

      gridPositions = [];
      for (let i = 0; i < projects.length; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const itemsInRow = row === rows - 1 ? projects.length - row * cols : cols;
        const rowW = itemsInRow * gridCardW + (itemsInRow - 1) * gGapX;
        const x = -rowW * 0.5 + gridCardW * 0.5 + col * (gridCardW + gGapX);
        const y = startY - row * (gridCardH + gGapY);
        gridPositions.push({ x, y });
      }

      const layoutH = viewModeRef.current === 'grid' ? gridTotalH : cardH;
      onGridLayoutChangeRef.current?.(
        projects.map((proj, i) => ({
          project: proj,
          cx: vw * 0.5 + gridPositions[i].x,
          cy: layoutH * 0.5 - gridPositions[i].y,
          width: gridCardW,
          height: gridCardH,
        }))
      );
    };

    // Smooth inertia, infinite wrapping, morphing & filter entrance state
    const state = {
      targetScroll: 0,
      currentScroll: 0,
      velocity: 0,
      cardScale: 1,
      curveCurrent: viewModeRef.current === 'grid' ? 0 : CAROUSEL_CONFIG.curveStrength,
      gridProgress: viewModeRef.current === 'grid' ? 1 : 0,
      enterOpacity: 0,
      enterSlide: reduced ? 0 : 38,
      moving: false,
      activeProjIdx: 0,
    };

    const resize = () => {
      const prevStep = step;
      const prevCurrentIdx = prevStep > 0 ? state.currentScroll / prevStep : 0;
      const prevTargetIdx = prevStep > 0 ? state.targetScroll / prevStep : 0;

      vw = container.clientWidth || window.innerWidth;
      const isMobile = vw < 640;

      // Always size cards strictly from viewport width (never from canvas height)
      cardW = Math.round(
        vw * (isMobile ? CAROUSEL_CONFIG.cardWidthRatioMobile : CAROUSEL_CONFIG.cardWidthRatio)
      );
      cardH = Math.round(cardW / CAROUSEL_CONFIG.cardAspect);
      gap = Math.round(vw * CAROUSEL_CONFIG.gapRatio);
      step = cardW + gap;
      loopW = step * slotCount;

      // Preserve exact fractional card position across resizes (zero visual jump)
      if (prevStep > 0) {
        state.currentScroll = prevCurrentIdx * step;
        state.targetScroll = prevTargetIdx * step;
      }

      computeGridLayout();

      // Canvas height is at least 1.85x resting card height so curved edge cards NEVER clip flat!
      const minCurvedH = Math.ceil(cardH * 1.85);
      vh = viewModeRef.current === 'grid' ? Math.max(minCurvedH, gridTotalH) : minCurvedH;

      // Keep the flow slot height at the resting card height (or grid height) so heading & title don't shift apart
      container.style.height = `${viewModeRef.current === 'grid' ? gridTotalH : cardH + 28}px`;

      renderer.setSize(vw, vh, false);
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;

      // Orthographic camera: 1 world unit = 1 CSS pixel, centered at strip midpoint
      camera.left = -vw * 0.5;
      camera.right = vw * 0.5;
      camera.top = vh * 0.5;
      camera.bottom = -vh * 0.5;
      camera.updateProjectionMatrix();

      meshes.forEach((mesh) => {
        mesh.material.uniforms.uScreenWidth.value = vw;
      });

      updateCoverScales();
      onCardSizeChangeRef.current?.({ width: cardW, height: cardH });
    };

    resize();

    let snapTimer = 0;
    const scheduleSnap = () => {
      window.clearTimeout(snapTimer);
      snapTimer = window.setTimeout(() => {
        state.targetScroll = Math.round(state.targetScroll / step) * step;
      }, CAROUSEL_CONFIG.snapDelay);
    };

    // ─── Autoplay Loop State Machine ───
    // Each cycle: settled -> preview slides up & plays (4s) -> preview slides down -> advance 1 card
    const autoplayEnabled = CAROUSEL_CONFIG.autoplayEnabled && !reduced;
    let autoplayPhase = 'idle'; // 'idle' | 'holding' | 'hiding' | 'moving' | 'paused'
    let autoplayTimer = 0;
    let resumeTimer = 0;
    let hoveringCenter = false;
    let tabHidden = typeof document !== 'undefined' ? document.hidden : false;
    let isVisible = true;

    const setPreview = (active) => {
      onPreviewChangeRef.current?.(active);
    };

    const clearAutoplayTimers = () => {
      window.clearTimeout(autoplayTimer);
      window.clearTimeout(resumeTimer);
    };

    const canAutoplayRun = () =>
      autoplayEnabled &&
      isVisible &&
      !tabHidden &&
      viewModeRef.current === 'carousel' &&
      !hoveringCenter &&
      !drag.active;

    const startHoldCycle = () => {
      if (!canAutoplayRun()) return;
      autoplayPhase = 'holding';
      setPreview(true);
      autoplayTimer = window.setTimeout(() => {
        if (!canAutoplayRun()) return;
        autoplayPhase = 'hiding';
        setPreview(false);
        autoplayTimer = window.setTimeout(() => {
          if (!canAutoplayRun()) return;
          autoplayPhase = 'moving';
          // Advance exactly one card smoothly using the same inertia lerp & scale settle
          state.targetScroll = Math.round(state.targetScroll / step) * step + step;
        }, CAROUSEL_CONFIG.previewSlideMs);
      }, CAROUSEL_CONFIG.autoplayHoldMs);
    };

    let lastInteractionTime = 0;
    const FLOW_RESUME_DELAY_MS = 2200;

    const pauseAutoplayForInteraction = () => {
      lastInteractionTime = performance.now();
      if (!autoplayEnabled) return;
      window.clearTimeout(autoplayTimer);
      window.clearTimeout(resumeTimer);
      autoplayPhase = 'paused';
      setPreview(false);
    };

    const scheduleResumeAfterHover = () => {
      lastInteractionTime = performance.now();
      if (!autoplayEnabled) return;
      window.clearTimeout(resumeTimer);
    };

    const drag = { active: false, startX: 0, lastX: 0, moved: false };

    const getHitMesh = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      const clickX = clientX - rect.left - vw * 0.5;
      const clickY = -(clientY - rect.top - vh * 0.5);

      for (let i = 0; i < meshes.length; i++) {
        const m = meshes[i];
        if (m.material.uniforms.uOpacity.value < 0.08) continue;
        const halfW = m.userData.w * 0.5 * state.cardScale;
        const halfH = m.userData.h * 0.5 * state.cardScale;
        if (
          Math.abs(clickX - m.userData.x) <= halfW &&
          Math.abs(clickY - m.userData.y) <= halfH
        ) {
          return { mesh: m, idx: i };
        }
      }
      return null;
    };

    const onWheel = (e) => {
      if (viewModeRef.current === 'grid') return;
      const absX = Math.abs(e.deltaX);
      const absY = Math.abs(e.deltaY);
      if (absX > 2 || absY > 2) {
        const delta = absX >= absY ? e.deltaX : e.deltaY * 0.65;
        if (absX >= absY) e.preventDefault();
        state.targetScroll += delta;
        scheduleSnap();
        pauseAutoplayForInteraction();
      }
    };

    const onPointerDown = (e) => {
      drag.active = true;
      drag.startX = e.clientX;
      drag.lastX = e.clientX;
      drag.moved = false;
      window.clearTimeout(snapTimer);
      pauseAutoplayForInteraction();
    };

    const onPointerMove = (e) => {
      // Update hover cursor & center-card hover pause
      const hit = getHitMesh(e.clientX, e.clientY);
      canvas.style.cursor = drag.active ? 'grabbing' : hit ? 'pointer' : viewModeRef.current === 'grid' ? 'default' : 'grab';

      const isOverCenter =
        viewModeRef.current === 'carousel' &&
        hit != null &&
        Math.abs(hit.mesh.userData.x) < step * 0.35;

      if (isOverCenter !== hoveringCenter) {
        hoveringCenter = isOverCenter;
        if (hoveringCenter) {
          window.clearTimeout(autoplayTimer);
          window.clearTimeout(resumeTimer);
          autoplayPhase = 'paused';
          setPreview(false);
        } else {
          scheduleResumeAfterHover();
        }
      }

      if (!drag.active || viewModeRef.current === 'grid') return;
      const dx = e.clientX - drag.lastX;
      drag.lastX = e.clientX;
      if (Math.abs(e.clientX - drag.startX) > 6) drag.moved = true;
      state.targetScroll -= dx * 1.2;
      pauseAutoplayForInteraction();
    };

    const onPointerUp = (e) => {
      if (!drag.active) return;
      drag.active = false;
      canvas.style.cursor = viewModeRef.current === 'grid' ? 'default' : 'grab';

      if (!drag.moved) {
        const hit = getHitMesh(e.clientX, e.clientY);
        if (!hit) return;

        if (viewModeRef.current === 'grid') {
          const proj = projects[hit.mesh.userData.projIdx];
          if (proj) onOpenProjectRef.current?.(proj);
          return;
        }

        const ox = hit.mesh.userData.x;
        if (Math.abs(ox) < step * 0.35) {
          const proj = projects[hit.mesh.userData.projIdx];
          if (proj) onOpenProjectRef.current?.(proj);
        } else {
          state.targetScroll += ox;
          scheduleSnap();
          pauseAutoplayForInteraction();
        }
      } else if (viewModeRef.current === 'carousel') {
        scheduleSnap();
        pauseAutoplayForInteraction();
      }
    };

    const onKeyDown = (e) => {
      if (viewModeRef.current === 'grid') return;
      if (e.target instanceof Element && e.target.closest('input, textarea, select, [role="dialog"]')) {
        return;
      }
      if (e.key === 'ArrowRight') {
        state.targetScroll += step;
        scheduleSnap();
        pauseAutoplayForInteraction();
      } else if (e.key === 'ArrowLeft') {
        state.targetScroll -= step;
        scheduleSnap();
        pauseAutoplayForInteraction();
      }
    };

    const onVisibilityChange = () => {
      tabHidden = document.hidden;
      if (tabHidden) {
        window.clearTimeout(autoplayTimer);
        window.clearTimeout(resumeTimer);
        autoplayPhase = 'paused';
        setPreview(false);
      } else if (canAutoplayRun() && !state.moving) {
        scheduleResumeAfterHover();
      }
    };

    // Allow About section project links to scroll & center a specific project cleanly
    const onCenterProject = (e) => {
      const targetId = e.detail?.id;
      if (!targetId) return;
      const idx = projects.findIndex((p) => p.id === targetId);
      if (idx < 0) return;

      let bestOffset = 0;
      let bestAbs = Infinity;
      for (let i = 0; i < meshes.length; i++) {
        if (meshes[i].userData.projIdx !== idx) continue;
        const ox = wrapOffset(i * step - state.currentScroll);
        if (Math.abs(ox) < bestAbs) {
          bestAbs = Math.abs(ox);
          bestOffset = ox;
        }
      }
      state.targetScroll = Math.round((state.currentScroll + bestOffset) / step) * step;
      pauseAutoplayForInteraction();
    };

    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('portfolio:center-project', onCenterProject);
    document.addEventListener('visibilitychange', onVisibilityChange);

    let rafId = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        // Pause all videos immediately when the section leaves the viewport
        if (!isVisible) {
          videoElements.forEach((v) => v.pause());
          window.clearTimeout(autoplayTimer);
          setPreview(false);
          autoplayPhase = 'paused';
        } else if (canAutoplayRun() && !state.moving) {
          scheduleResumeAfterHover();
        }
      },
      { threshold: 0.02 }
    );
    observer.observe(container);

    // True Euclidean modulo wrapping into [-loopW/2, +loopW/2) — seamless in both directions
    const wrapOffset = (val) => {
      if (loopW <= 0) return val;
      const wrapped = ((val % loopW) + loopW) % loopW;
      return wrapped > loopW * 0.5 ? wrapped - loopW : wrapped;
    };

    // Keep currentScroll & targetScroll bounded without affecting rendered positions
    const normalizeScroll = () => {
      if (loopW <= 0) return;
      if (Math.abs(state.currentScroll) > loopW * 2 && Math.abs(state.targetScroll) > loopW * 2) {
        const shift = Math.trunc(state.currentScroll / loopW) * loopW;
        state.currentScroll -= shift;
        state.targetScroll -= shift;
      }
    };

    let lastMode = viewModeRef.current;
    let lastFrameTime = performance.now();
    const tick = (now = performance.now()) => {
      rafId = window.requestAnimationFrame(tick);
      const dt = Math.min(Math.max((now - lastFrameTime) / 1000, 0), 0.05);
      lastFrameTime = now;
      if (!isVisible) return;

      const isGrid = viewModeRef.current === 'grid';
      if (viewModeRef.current !== lastMode) {
        lastMode = viewModeRef.current;
        resize();
      }
      const targetGrid = isGrid ? 1 : 0;
      state.gridProgress += (targetGrid - state.gridProgress) * (reduced ? 1 : CAROUSEL_CONFIG.gridLerp);

      // Smooth fade-in and slide-in on filter change
      state.enterOpacity += (1 - state.enterOpacity) * (reduced ? 1 : CAROUSEL_CONFIG.filterFadeSpeed);
      state.enterSlide += (0 - state.enterSlide) * (reduced ? 1 : CAROUSEL_CONFIG.filterFadeSpeed);

      // Continuous, frame-rate-independent LEFT -> RIGHT infinite flow
      // Decreasing targetScroll increases (i * step - currentScroll), moving cards left -> right.
      // When exiting the right edge, Euclidean wrapOffset re-enters seamlessly from the left.
      const recentlyInteracted = now - lastInteractionTime < FLOW_RESUME_DELAY_MS;
      const shouldFlow =
        !reduced &&
        !isGrid &&
        !tabHidden &&
        !drag.active &&
        !hoveringCenter &&
        !recentlyInteracted;

      if (shouldFlow) {
        const flowSpeed = Math.max(48, step * 0.16);
        state.targetScroll -= flowSpeed * dt;
      }

      const lerpFactor = reduced ? 1 : CAROUSEL_CONFIG.lerp;
      const prev = state.currentScroll;
      state.currentScroll += (state.targetScroll - state.currentScroll) * lerpFactor;
      const vel = isGrid ? 0 : (state.currentScroll - prev) / Math.max(1, step * 0.14);
      state.velocity += (vel - state.velocity) * 0.2;
      normalizeScroll();

      // Only shrink cards / blur title during strong manual drags or snaps, not gentle continuous flow
      const isMoving =
        !isGrid &&
        !shouldFlow &&
        Math.abs(state.targetScroll - state.currentScroll) > 3.5;
      if (isMoving !== state.moving) {
        state.moving = isMoving;
        onMovingChangeRef.current?.(isMoving);
      }

      // Ensure discrete preview bar stays off during continuous left-to-right motion
      if (autoplayPhase !== 'paused') {
        autoplayPhase = 'paused';
        setPreview(false);
      }

      const targetScale = isMoving && !reduced ? CAROUSEL_CONFIG.movingScale : 1;
      state.cardScale += (targetScale - state.cardScale) * 0.12;

      const isMobile = vw < 640;
      const baseCurve = reduced
        ? 0
        : isMobile
          ? CAROUSEL_CONFIG.curveStrengthMobile
          : CAROUSEL_CONFIG.curveStrength;
      const targetCurve = baseCurve * (1 - state.gridProgress);
      state.curveCurrent += (targetCurve - state.curveCurrent) * 0.12;

      let closestDist = Infinity;
      let closestProjIdx = 0;
      const activeVideoFlags = new Array(projects.length).fill(false);

      for (let i = 0; i < meshes.length; i++) {
        const mesh = meshes[i];
        const { projIdx, isPrimary } = mesh.userData;

        // Horizontal strip position (infinite loop)
        const rawX = i * step - state.currentScroll;
        const stripX = wrapOffset(rawX) + state.enterSlide;
        const stripY = 0;

        // Morph between strip coordinates and flat responsive grid coordinates
        const gp = gridPositions[projIdx] || { x: stripX, y: stripY };
        const x = isPrimary ? stripX + (gp.x - stripX) * state.gridProgress : stripX;
        const y = isPrimary ? stripY + (gp.y - stripY) * state.gridProgress : stripY;
        const w = isPrimary ? cardW + (gridCardW - cardW) * state.gridProgress : cardW;
        const h = isPrimary ? cardH + (gridCardH - cardH) * state.gridProgress : cardH;

        // Non-primary duplicate wrap slots fade out smoothly during Grid View
        const slotAlpha = isPrimary ? 1 : 1 - state.gridProgress;
        const opacity = state.enterOpacity * slotAlpha;

        mesh.scale.set(w, h, 1);
        mesh.userData.x = x;
        mesh.userData.y = y;
        mesh.userData.w = w;
        mesh.userData.h = h;

        const u = mesh.material.uniforms;
        u.uOffset.value.set(x, y);
        u.uCardScale.value = isGrid ? 1 : state.cardScale;
        u.uCurveStrength.value = state.curveCurrent;
        u.uCurveFade.value = 1 - state.gridProgress;
        u.uVelocity.value = state.velocity;
        u.uOpacity.value = opacity;

        // Track if card is visible on screen (for off-screen video pausing)
        if (opacity > 0.05 && Math.abs(x) < vw * 0.5 + w * 0.7) {
          activeVideoFlags[projIdx] = true;
        }

        if (!isGrid) {
          const d = Math.abs(wrapOffset(rawX));
          if (d < closestDist) {
            closestDist = d;
            closestProjIdx = projIdx;
          }
        }
      }

      // Pause off-screen videos, resume visible videos
      projectTextures.forEach((entry, idx) => {
        if (!entry.video) return;
        if (activeVideoFlags[idx]) {
          if (entry.video.paused) entry.video.play().catch(() => {});
        } else if (!entry.video.paused) {
          entry.video.pause();
        }
      });

      if (!isGrid && closestProjIdx !== state.activeProjIdx) {
        state.activeProjIdx = closestProjIdx;
        onActiveChangeRef.current?.(closestProjIdx);
      }

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(snapTimer);
      clearAutoplayTimers();
      setPreview(false);
      observer.disconnect();
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', resize);
      window.removeEventListener('portfolio:center-project', onCenterProject);
      document.removeEventListener('visibilitychange', onVisibilityChange);

      sharedGeo.dispose();
      meshes.forEach((m) => m.material.dispose());
      projectTextures.forEach((entry) => {
        if (entry.video) {
          entry.video.pause();
          entry.video.src = '';
        }
        entry.tex.dispose();
      });
      renderer.dispose();
    };
  }, [projects, filterKey]);

  return (
    <div
      ref={containerRef}
      className="relative w-full overflow-visible"
      style={{ height: viewMode === 'grid' ? '520px' : '260px' }}
    >
      <canvas
        ref={canvasRef}
        className="pointer-events-auto absolute left-1/2 top-1/2 block -translate-x-1/2 -translate-y-1/2 touch-pan-y select-none"
      />
    </div>
  );
}
