import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { prefersReducedMotion } from '../../lib/gsapConfig';

const VISOR_W = 512;
const VISOR_H = 440;

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawFaceCanvas(ctx, state) {
  const { lookX, lookY, blink, happy, blush } = state;

  // Deep glossy obsidian display background
  ctx.fillStyle = '#070607';
  ctx.fillRect(0, 0, VISOR_W, VISOR_H);

  // Subtle warm radial illumination from the glowing orange bezel rim
  const rimGlow = ctx.createRadialGradient(
    VISOR_W * 0.5,
    VISOR_H * 0.5,
    130,
    VISOR_W * 0.5,
    VISOR_H * 0.5,
    290
  );
  rimGlow.addColorStop(0, 'rgba(7, 6, 7, 0)');
  rimGlow.addColorStop(0.75, 'rgba(255, 130, 56, 0.08)');
  rimGlow.addColorStop(1, 'rgba(255, 118, 42, 0.24)');
  ctx.fillStyle = rimGlow;
  ctx.fillRect(0, 0, VISOR_W, VISOR_H);

  const cx = VISOR_W * 0.5 + lookX * 34;
  const cy = VISOR_H * 0.48 + lookY * 22;
  const eyeGap = 98;

  // Soft warm cheek glow when happy/waving
  if (blush > 0.02) {
    ctx.save();
    for (const side of [-1, 1]) {
      const bx = cx + side * (eyeGap + 38);
      const by = cy + 54;
      const g = ctx.createRadialGradient(bx, by, 2, bx, by, 34);
      g.addColorStop(0, `rgba(255, 132, 62, ${0.36 * blush})`);
      g.addColorStop(1, 'rgba(255, 132, 62, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(bx, by, 34, 20, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Expressive eyes: morph smoothly between idle rounded pills and happy curved arcs (⌒ ⌒)
  for (const side of [-1, 1]) {
    const ex = cx + side * eyeGap;
    const ey = cy;

    ctx.save();
    if (happy > 0.32) {
      const lift = (happy - 0.32) / 0.68;
      ctx.strokeStyle = '#FFF7EA';
      ctx.lineWidth = 20;
      ctx.lineCap = 'round';
      ctx.shadowColor = '#FF9C4D';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(ex, ey + 18 - lift * 6, 33, Math.PI * 1.12, Math.PI * 1.88, false);
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(ex, ey + 18 - lift * 6, 33, Math.PI * 1.18, Math.PI * 1.82, false);
      ctx.stroke();
    } else {
      // Sleek rounded capsule eyes with blinking squash
      const eyeW = 48;
      const openH = 68;
      const eyeH = Math.max(7, openH * (1 - blink * 0.94));
      const r = Math.min(24, eyeH * 0.5);

      ctx.shadowColor = '#FF8A3D';
      ctx.shadowBlur = 22;
      ctx.fillStyle = '#FFF6E8';
      drawRoundedRect(ctx, ex - eyeW / 2, ey - eyeH / 2, eyeW, eyeH, r);
      ctx.fill();

      ctx.shadowBlur = 0;
      const eyeGrad = ctx.createLinearGradient(0, ey - eyeH / 2, 0, ey + eyeH / 2);
      eyeGrad.addColorStop(0, '#FFFFFF');
      eyeGrad.addColorStop(0.7, '#FFF2E0');
      eyeGrad.addColorStop(1, '#FFD2AE');
      ctx.fillStyle = eyeGrad;
      drawRoundedRect(ctx, ex - eyeW / 2, ey - eyeH / 2, eyeW, eyeH, r);
      ctx.fill();

      if (blink < 0.55) {
        const a = 1 - blink / 0.55;
        ctx.fillStyle = `rgba(255, 255, 255, ${0.95 * a})`;
        ctx.beginPath();
        ctx.arc(ex - 8 + lookX * 4, ey - 13 + lookY * 3, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // Cute mouth: subtle small smile in idle, cheerful D-shaped half-moon smile when waving/happy!
  ctx.save();
  if (happy > 0.35) {
    const scale = 0.72 + (happy - 0.35) * 0.44;
    const mw = 52 * scale;
    const mh = 26 * scale;
    const mx = cx;
    const my = cy + 56;

    ctx.shadowColor = '#FF9C4D';
    ctx.shadowBlur = 16;
    ctx.fillStyle = '#FFF7EA';
    ctx.beginPath();
    ctx.moveTo(mx - mw / 2, my);
    ctx.lineTo(mx + mw / 2, my);
    ctx.quadraticCurveTo(mx + mw / 2, my + mh, mx, my + mh);
    ctx.quadraticCurveTo(mx - mw / 2, my + mh, mx - mw / 2, my);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.strokeStyle = 'rgba(255, 240, 218, 0.78)';
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.shadowColor = '#FF8A3D';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(cx, cy + 48, 17, Math.PI * 0.18, Math.PI * 0.82, false);
    ctx.stroke();
  }
  ctx.restore();

  // Soft upper-right glossy glass reflection highlight
  ctx.save();
  const sheen = ctx.createRadialGradient(
    VISOR_W * 0.64,
    VISOR_H * 0.18,
    12,
    VISOR_W * 0.62,
    VISOR_H * 0.2,
    150
  );
  sheen.addColorStop(0, 'rgba(255, 250, 244, 0.12)');
  sheen.addColorStop(0.45, 'rgba(255, 244, 232, 0.03)');
  sheen.addColorStop(1, 'rgba(255, 244, 232, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, VISOR_W, VISOR_H);
  ctx.restore();
}

function createStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#0E0B0A');

  const topPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 10),
    new THREE.MeshBasicMaterial({ color: '#FFF6EA', side: THREE.DoubleSide })
  );
  topPanel.position.set(0, 7.5, 2.5);
  topPanel.rotation.x = Math.PI * 0.45;
  envScene.add(topPanel);

  const leftPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 8),
    new THREE.MeshBasicMaterial({ color: '#FFEBD6', side: THREE.DoubleSide })
  );
  leftPanel.position.set(-8, 2.5, 5);
  leftPanel.lookAt(0, 0, 0);
  envScene.add(leftPanel);

  // Warm amber-orange studio rim reflection panel
  const rimPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 8),
    new THREE.MeshBasicMaterial({ color: '#FF7D36', side: THREE.DoubleSide })
  );
  rimPanel.position.set(8.2, 2.2, -2.5);
  rimPanel.lookAt(0, 0, 0);
  envScene.add(rimPanel);

  // Subtle warm floor bounce
  const bouncePanel = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 16),
    new THREE.MeshBasicMaterial({ color: '#2B1B12', side: THREE.DoubleSide })
  );
  bouncePanel.position.set(0, -6, 0);
  bouncePanel.rotation.x = -Math.PI / 2;
  envScene.add(bouncePanel);

  const envRT = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return envRT;
}

function createRoundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

export default function RobotMascotScene({ entranceRef, bubbleVisible }) {
  const mountRef = useRef(null);
  const triggerInteractionRef = useRef(null);
  const [clickBubble, setClickBubble] = useState(false);
  const bubbleTimerRef = useRef(null);

  const showBubble = bubbleVisible || clickBubble;

  const triggerClickBubble = (durationMs = 1900) => {
    setClickBubble(true);
    if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current);
    bubbleTimerRef.current = window.setTimeout(() => {
      setClickBubble(false);
    }, durationMs);
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    const reducedMotion = prefersReducedMotion();
    const isMobile = window.matchMedia('(max-width: 767px)').matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(container.clientWidth || 420, container.clientHeight || 480);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = false;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const envRT = createStudioEnvironment(renderer);
    scene.environment = envRT.texture;

    const camera = new THREE.PerspectiveCamera(
      34,
      (container.clientWidth || 420) / (container.clientHeight || 480),
      0.1,
      40
    );
    camera.position.set(0, 0.14, 6.25);

    // ─── Studio Lighting (Warm Ivory, Copper & Amber-Orange — Zero Blue/Cyan) ───
    const hemi = new THREE.HemisphereLight('#FFF3E4', '#1E140E', 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#FFF5E8', 1.75);
    keyLight.position.set(-3.2, 4.6, 5.4);
    scene.add(keyLight);

    const softFill = new THREE.DirectionalLight('#FFD8B5', 0.5);
    softFill.position.set(2.6, 0.8, 4.2);
    scene.add(softFill);

    // Warm orange rim light hugging the ivory helmet and copper trim
    const rimLight = new THREE.DirectionalLight('#FF6A28', 1.95);
    rimLight.position.set(3.8, 2.0, -3.0);
    scene.add(rimLight);

    const leftRim = new THREE.DirectionalLight('#FF9852', 0.65);
    leftRim.position.set(-4.0, 1.4, -2.8);
    scene.add(leftRim);

    // Subtle warm visor glow spilling softly onto chest & collar
    const visorBounceLight = new THREE.PointLight('#FF9440', 0.72, 3.6);
    visorBounceLight.position.set(0, 0.35, 1.45);
    scene.add(visorBounceLight);

    // ─── Premium Futuristic Materials ───
    const ivoryMat = new THREE.MeshPhysicalMaterial({
      color: '#F4F0EA',
      roughness: 0.22,
      metalness: 0.04,
      clearcoat: 0.72,
      clearcoatRoughness: 0.14,
      envMapIntensity: 0.95,
    });

    const ivoryPanelMat = new THREE.MeshPhysicalMaterial({
      color: '#ECE7DF',
      roughness: 0.26,
      metalness: 0.06,
      clearcoat: 0.55,
      clearcoatRoughness: 0.18,
    });

    const copperMat = new THREE.MeshStandardMaterial({
      color: '#D49A74',
      roughness: 0.22,
      metalness: 0.86,
      envMapIntensity: 1.15,
    });

    const graphiteMat = new THREE.MeshStandardMaterial({
      color: '#1D1A18',
      roughness: 0.34,
      metalness: 0.6,
    });

    const visorRingGlowMat = new THREE.MeshStandardMaterial({
      color: '#FFB46E',
      emissive: '#FF7D2E',
      emissiveIntensity: 1.45,
      roughness: 0.18,
      metalness: 0.25,
    });

    const indicatorGlowMat = new THREE.MeshStandardMaterial({
      color: '#FFD099',
      emissive: '#FF8A38',
      emissiveIntensity: 1.4,
      roughness: 0.18,
    });

    // Dynamic Visor Face CanvasTexture
    const faceCanvas = document.createElement('canvas');
    faceCanvas.width = VISOR_W;
    faceCanvas.height = VISOR_H;
    const faceCtx = faceCanvas.getContext('2d');
    const faceTexture = new THREE.CanvasTexture(faceCanvas);
    faceTexture.colorSpace = THREE.SRGBColorSpace;
    faceTexture.minFilter = THREE.LinearFilter;
    faceTexture.magFilter = THREE.LinearFilter;

    const faceState = {
      lookX: 0,
      lookY: 0,
      blink: 0,
      happy: 0,
      blush: 0,
    };
    drawFaceCanvas(faceCtx, faceState);
    faceTexture.needsUpdate = true;

    const visorGlassMat = new THREE.MeshPhysicalMaterial({
      map: faceTexture,
      emissiveMap: faceTexture,
      emissive: new THREE.Color('#FFFFFF'),
      emissiveIntensity: 1.0,
      roughness: 0.05,
      metalness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      reflectivity: 1.0,
    });

    // ─── Robot Hierarchy (Sleek Rounded-Rectangular AI Companion) ───
    const robotRoot = new THREE.Group();
    scene.add(robotRoot);

    const floatGroup = new THREE.Group();
    robotRoot.add(floatGroup);

    // Soft ambient contact shadow disc
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext('2d');
    const sGrad = sCtx.createRadialGradient(128, 128, 8, 128, 128, 120);
    sGrad.addColorStop(0, 'rgba(0, 0, 0, 0.62)');
    sGrad.addColorStop(0.55, 'rgba(255, 102, 42, 0.1)');
    sGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    sCtx.fillStyle = sGrad;
    sCtx.fillRect(0, 0, 256, 256);
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowDisc = new THREE.Mesh(
      new THREE.PlaneGeometry(2.55, 2.55),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
    );
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.set(0, -1.6, 0);
    robotRoot.add(shadowDisc);

    // ── Slim Compact Torso (Clean Rounded-Rectangle Chassis, NO circular chest button!) ──
    const bodyGroup = new THREE.Group();
    bodyGroup.position.set(0, -0.52, 0);
    floatGroup.add(bodyGroup);

    // Main slim torso block
    const torsoMesh = new THREE.Mesh(
      new RoundedBoxGeometry(1.06, 0.94, 0.72, 7, 0.18),
      ivoryMat
    );
    bodyGroup.add(torsoMesh);

    // Clean recessed rectangular front utility plate (replaces circular chest button)
    const chestPlateFrame = new THREE.Mesh(
      new RoundedBoxGeometry(0.58, 0.52, 0.06, 5, 0.08),
      copperMat
    );
    chestPlateFrame.position.set(0, 0.04, 0.345);
    bodyGroup.add(chestPlateFrame);

    const chestPlate = new THREE.Mesh(
      new RoundedBoxGeometry(0.54, 0.48, 0.055, 5, 0.07),
      ivoryPanelMat
    );
    chestPlate.position.set(0, 0.04, 0.36);
    bodyGroup.add(chestPlate);

    // Four delicate copper corner micro-rivets
    const rivetGeo = new THREE.SphereGeometry(0.024, 14, 14);
    for (const [rx, ry] of [
      [-0.31, 0.32],
      [0.31, 0.32],
      [-0.31, -0.25],
      [0.31, -0.25],
    ]) {
      const rivet = new THREE.Mesh(rivetGeo, copperMat);
      rivet.position.set(rx, ry, 0.355);
      bodyGroup.add(rivet);
    }

    // Minimalist horizontal copper slot bar & two tiny warm glowing status dashes
    const slotBar = new THREE.Mesh(
      new RoundedBoxGeometry(0.14, 0.032, 0.02, 2, 0.012),
      copperMat
    );
    slotBar.position.set(-0.13, 0.18, 0.39);
    bodyGroup.add(slotBar);

    const dash1 = new THREE.Mesh(
      new RoundedBoxGeometry(0.075, 0.024, 0.02, 2, 0.01),
      indicatorGlowMat
    );
    dash1.position.set(0.15, 0.195, 0.39);
    const dash2 = dash1.clone();
    dash2.position.set(0.15, 0.155, 0.39);
    bodyGroup.add(dash1, dash2);

    // Slim hip/pelvis belt unit with crisp copper seam trim
    const pelvis = new THREE.Mesh(
      new RoundedBoxGeometry(0.98, 0.28, 0.66, 6, 0.09),
      ivoryMat
    );
    pelvis.position.set(0, -0.44, 0);
    bodyGroup.add(pelvis);

    const waistTrim = new THREE.Mesh(
      new RoundedBoxGeometry(1.01, 0.032, 0.685, 3, 0.014),
      copperMat
    );
    waistTrim.position.set(0, -0.32, 0);
    bodyGroup.add(waistTrim);

    // Metallic copper collar ring at neck
    const collarRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.036, 16, 48),
      copperMat
    );
    collarRing.rotation.x = Math.PI / 2;
    collarRing.position.set(0, 0.49, 0);
    bodyGroup.add(collarRing);

    const neckCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.3, 0.14, 32),
      graphiteMat
    );
    neckCore.position.set(0, 0.52, 0);
    bodyGroup.add(neckCore);

    // ── Slim Articulated Legs with Clean Rounded Boots ──
    const makeLeg = (side) => {
      const hip = new THREE.Group();
      hip.position.set(side * 0.27, -1.04, 0);

      // Subtle mechanical hip joint disc
      const hipJoint = new THREE.Mesh(
        new THREE.CylinderGeometry(0.085, 0.085, 0.12, 20),
        graphiteMat
      );
      hipJoint.rotation.z = Math.PI / 2;
      hip.add(hipJoint);

      // Slim upper leg segment
      const legUpper = new THREE.Mesh(
        new RoundedBoxGeometry(0.31, 0.32, 0.36, 5, 0.09),
        ivoryMat
      );
      legUpper.position.set(0, -0.14, 0);
      hip.add(legUpper);

      // Fine copper ankle trim band
      const ankleTrim = new THREE.Mesh(
        new RoundedBoxGeometry(0.33, 0.028, 0.38, 3, 0.012),
        copperMat
      );
      ankleTrim.position.set(0, -0.26, 0);
      hip.add(ankleTrim);

      // Sleek rounded futuristic boot
      const boot = new THREE.Mesh(
        new RoundedBoxGeometry(0.36, 0.27, 0.52, 6, 0.1),
        ivoryMat
      );
      boot.position.set(0, -0.39, 0.08);
      hip.add(boot);

      // Minimalist toe cap detail
      const toeCap = new THREE.Mesh(
        new RoundedBoxGeometry(0.16, 0.055, 0.04, 3, 0.02),
        ivoryPanelMat
      );
      toeCap.position.set(0, -0.4, 0.335);
      hip.add(toeCap);

      // Dark metallic copper sole pad
      const sole = new THREE.Mesh(
        new RoundedBoxGeometry(0.34, 0.04, 0.5, 4, 0.018),
        graphiteMat
      );
      sole.position.set(0, -0.525, 0.08);
      hip.add(sole);

      return hip;
    };

    const leftLegPivot = makeLeg(-1);
    const rightLegPivot = makeLeg(1);
    floatGroup.add(leftLegPivot, rightLegPivot);

    // ── Slim Articulated Arms with Double Copper Wrist Bands & Rounded Hands ──
    const makeArm = (side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.58, -0.22, 0);

      // Mechanical shoulder joint ball
      const shoulderBall = new THREE.Mesh(
        new THREE.SphereGeometry(0.115, 22, 22),
        graphiteMat
      );
      pivot.add(shoulderBall);

      // Shoulder ivory sleeve cap
      const shoulderCap = new THREE.Mesh(
        new THREE.SphereGeometry(0.175, 24, 24),
        ivoryMat
      );
      shoulderCap.scale.set(0.95, 0.85, 0.95);
      shoulderCap.position.set(side * 0.06, -0.02, 0);
      pivot.add(shoulderCap);

      // Slim tapered arm cylinder
      const armShaft = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.135, 0.36, 16, 28),
        ivoryMat
      );
      armShaft.position.set(side * 0.14, -0.26, 0);
      armShaft.rotation.z = side * 0.24;
      pivot.add(armShaft);

      // Double copper cuff rings near wrist
      const wristGroup = new THREE.Group();
      wristGroup.position.set(side * 0.21, -0.44, 0);
      wristGroup.rotation.z = side * 0.24;

      const cuff1 = new THREE.Mesh(
        new THREE.TorusGeometry(0.14, 0.017, 14, 36),
        copperMat
      );
      cuff1.rotation.x = Math.PI / 2;
      cuff1.position.y = 0.032;

      const cuff2 = cuff1.clone();
      cuff2.position.y = -0.012;
      wristGroup.add(cuff1, cuff2);
      pivot.add(wristGroup);

      // Elegant rounded gloved hand + subtle thumb
      const hand = new THREE.Mesh(
        new THREE.SphereGeometry(0.15, 24, 24),
        ivoryMat
      );
      hand.scale.set(0.92, 1.05, 0.86);
      hand.position.set(side * 0.245, -0.54, 0.01);
      pivot.add(hand);

      const thumb = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.044, 0.075, 10, 16),
        ivoryMat
      );
      thumb.position.set(side * 0.135, -0.5, 0.085);
      thumb.rotation.z = side * -0.45;
      thumb.rotation.x = 0.32;
      pivot.add(thumb);

      return pivot;
    };

    const leftArmPivot = makeArm(-1);
    const rightArmPivot = makeArm(1);
    floatGroup.add(leftArmPivot, rightArmPivot);

    // ── Proportionally Larger Smoothly Curved Rectangular Helmet Head ──
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.86, 0);
    floatGroup.add(headGroup);

    // Sleek rounded-cube astronaut helmet shell
    const helmetGeo = new RoundedBoxGeometry(2.06, 1.72, 1.62, 10, 0.62);
    const helmetMesh = new THREE.Mesh(helmetGeo, ivoryMat);
    headGroup.add(helmetMesh);

    // Subtle recessed top cap detail (modern sensor patch, no bulky antenna ball)
    const topVent = new THREE.Mesh(
      new RoundedBoxGeometry(0.38, 0.045, 0.22, 3, 0.02),
      copperMat
    );
    topVent.position.set(0, 0.855, 0.06);
    headGroup.add(topVent);

    const topCapInner = new THREE.Mesh(
      new RoundedBoxGeometry(0.3, 0.05, 0.15, 2, 0.015),
      ivoryPanelMat
    );
    topCapInner.position.set(0, 0.858, 0.06);
    headGroup.add(topCapInner);

    // Luminous warm orange-amber bezel ring framing the glossy black visor!
    const ringOuterShape = createRoundedRectShape(1.56, 1.32, 0.48);
    const ringInnerHole = createRoundedRectShape(1.42, 1.18, 0.42);
    ringOuterShape.holes.push(ringInnerHole);
    const ringGeo = new THREE.ExtrudeGeometry(ringOuterShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.036,
      bevelSize: 0.032,
      bevelSegments: 8,
      curveSegments: 32,
    });
    const glowingBezel = new THREE.Mesh(ringGeo, visorRingGlowMat);
    glowingBezel.position.set(0, -0.02, 0.72);
    headGroup.add(glowingBezel);

    // Pure, uninterrupted curved glossy black face display (NO circular nose!)
    const visorShape = createRoundedRectShape(1.43, 1.19, 0.425);
    const visorGeo = new THREE.ShapeGeometry(visorShape, 36);
    const vPos = visorGeo.attributes.position;
    const uvs = new Float32Array(vPos.count * 2);
    for (let i = 0; i < vPos.count; i++) {
      uvs[i * 2] = (vPos.getX(i) + 1.43 / 2) / 1.43;
      uvs[i * 2 + 1] = (vPos.getY(i) + 1.19 / 2) / 1.19;
    }
    visorGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));

    const visorBack = new THREE.Mesh(visorGeo, graphiteMat);
    visorBack.position.set(0, -0.02, 0.79);
    headGroup.add(visorBack);

    const visorMesh = new THREE.Mesh(visorGeo, visorGlassMat);
    visorMesh.position.set(0, -0.02, 0.855);
    headGroup.add(visorMesh);

    // Sleek soft warm orange glow halo plane directly behind the bezel rim
    const glowCanvas = document.createElement('canvas');
    glowCanvas.width = 256;
    glowCanvas.height = 256;
    const gCtx = glowCanvas.getContext('2d');
    const rg = gCtx.createRadialGradient(128, 128, 60, 128, 128, 128);
    rg.addColorStop(0, 'rgba(255, 138, 56, 0.48)');
    rg.addColorStop(0.55, 'rgba(255, 94, 34, 0.16)');
    rg.addColorStop(1, 'rgba(255, 94, 34, 0)');
    gCtx.fillStyle = rg;
    gCtx.fillRect(0, 0, 256, 256);
    const haloTex = new THREE.CanvasTexture(glowCanvas);
    const visorGlowSprite = new THREE.Mesh(
      new THREE.PlaneGeometry(2.35, 2.05),
      new THREE.MeshBasicMaterial({
        map: haloTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.42,
      })
    );
    visorGlowSprite.position.set(0, -0.02, 0.76);
    headGroup.add(visorGlowSprite);

    // Sleek side ear-cups with polished copper metallic outer rings
    for (const side of [-1, 1]) {
      const earGroup = new THREE.Group();
      earGroup.position.set(side * 1.03, -0.02, 0);

      const earMount = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.3, 0.16, 36),
        graphiteMat
      );
      earMount.rotation.z = Math.PI / 2;
      earGroup.add(earMount);

      const earOuterRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.042, 16, 48),
        copperMat
      );
      earOuterRing.rotation.y = Math.PI / 2;
      earOuterRing.position.set(side * 0.075, 0, 0);
      earGroup.add(earOuterRing);

      const earCap = new THREE.Mesh(
        new THREE.SphereGeometry(0.285, 28, 22),
        ivoryMat
      );
      earCap.scale.set(0.38, 1.0, 1.0);
      earCap.position.set(side * 0.085, 0, 0);
      earGroup.add(earCap);

      headGroup.add(earGroup);
    }

    // ─── Interaction & Animation State ───
    const pointer = { x: 0, y: 0 };
    let interactionTimer = 0;
    let interactionMode = 'wave';
    let isVisible = true;
    let lastDrawTime = 0;
    let nextBlinkAt = 2.4;
    let blinkPhase = -1;
    let pendingDoubleBlink = false;

    triggerInteractionRef.current = () => {
      interactionMode = Math.random() > 0.45 ? 'dance' : 'wave';
      interactionTimer = 2.2;
      triggerClickBubble(2050);
    };

    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.42;
      pointer.x = Math.max(-1, Math.min(1, (e.clientX - cx) / (window.innerWidth * 0.45)));
      pointer.y = Math.max(-1, Math.min(1, -(e.clientY - cy) / (window.innerHeight * 0.45)));
    };

    const onTouchMove = (e) => {
      if (!e.touches || !e.touches[0]) return;
      onPointerMove(e.touches[0]);
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 420;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('resize', onResize);

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.02 }
    );
    io.observe(container);

    // ─── Animation Loop ───
    let rafId = 0;
    const clock = new THREE.Clock();

    const renderFrame = (dt, elapsed) => {
      const ent = entranceRef?.current ?? {
        phase: 'idle',
        rootYaw: 0,
        headLookX: 0,
        headLookY: 0,
        headTiltZ: 0,
        runIntensity: 0,
        landSquash: 0,
        waveAmount: 0,
      };

      const isIdlePhase = ent.phase === 'idle';
      const isEntering = ent.phase !== 'idle';

      let clickAct = 0;
      if (interactionTimer > 0) {
        interactionTimer = Math.max(0, interactionTimer - dt);
        clickAct = Math.min(1, interactionTimer / 0.42);
      }

      const activeWave = Math.max(ent.waveAmount || 0, clickAct);
      const isDancing = clickAct > 0.05 && interactionMode === 'dance';

      // Cursor tracking (eyes & head) once settled
      const desiredLookX = isIdlePhase ? pointer.x * 0.92 : ent.headLookX || 0;
      const desiredLookY = isIdlePhase ? -pointer.y * 0.78 : ent.headLookY || 0;
      faceState.lookX += (desiredLookX - faceState.lookX) * Math.min(1, dt * 8);
      faceState.lookY += (desiredLookY - faceState.lookY) * Math.min(1, dt * 8);

      // Natural blinking
      if (!reducedMotion && elapsed >= nextBlinkAt && blinkPhase < 0) {
        blinkPhase = 0;
        pendingDoubleBlink = Math.random() < 0.22;
      }
      if (blinkPhase >= 0) {
        blinkPhase += dt * 5.8;
        if (blinkPhase >= Math.PI) {
          faceState.blink = 0;
          blinkPhase = -1;
          if (pendingDoubleBlink) {
            pendingDoubleBlink = false;
            nextBlinkAt = elapsed + 0.16;
          } else {
            nextBlinkAt = elapsed + 2.6 + Math.random() * 2.5;
          }
        } else {
          faceState.blink = Math.sin(blinkPhase);
        }
      }

      const targetHappy = activeWave > 0.08 ? 1 : 0;
      faceState.happy += (targetHappy - faceState.happy) * Math.min(1, dt * 9);
      faceState.blush += (targetHappy - faceState.blush) * Math.min(1, dt * 7);

      if (elapsed - lastDrawTime > 0.022) {
        lastDrawTime = elapsed;
        drawFaceCanvas(faceCtx, faceState);
        faceTexture.needsUpdate = true;
      }

      // Root yaw rotation
      robotRoot.rotation.y += ((ent.rootYaw || 0) - robotRoot.rotation.y) * Math.min(1, dt * 8.5);

      // Running stride coordination (legs + arms + torso lean + vertical bounce)
      const runAmt = ent.runIntensity || 0;
      const strideFreq = isMobile ? 12.5 : 14.5;
      const stride = Math.sin(elapsed * strideFreq);
      const runBounce = Math.abs(stride) * 0.2 * runAmt;
      const idleFloat = reducedMotion || runAmt > 0.1 ? 0 : Math.sin(elapsed * 1.45) * 0.065;
      const danceHop = isDancing ? Math.abs(Math.sin(elapsed * 8.2)) * 0.12 * clickAct : 0;

      const squash = ent.landSquash || 0;
      floatGroup.scale.set(1 + squash * 0.1, 1 - squash * 0.11, 1 + squash * 0.1);
      floatGroup.position.y = idleFloat + runBounce + danceHop - squash * 0.12;

      // Dynamic contact shadow
      const liftHeight = floatGroup.position.y;
      const shadowScale = Math.max(0.74, 0.98 - liftHeight * 0.48);
      shadowDisc.scale.set(shadowScale, shadowScale, 1);

      // Subtle breathing + forward run lean
      const breath = 1 + (reducedMotion ? 0 : Math.sin(elapsed * 2.0) * 0.011);
      bodyGroup.scale.set(breath, 1 / Math.sqrt(breath), breath);
      bodyGroup.rotation.x += (runAmt * 0.22 - bodyGroup.rotation.x) * Math.min(1, dt * 10);
      bodyGroup.rotation.z =
        runAmt > 0.05
          ? stride * 0.075 * runAmt
          : isDancing
            ? Math.sin(elapsed * 4.6) * 0.11 * clickAct
            : Math.sin(elapsed * 0.9) * 0.018;

      // Leg stride animation
      if (runAmt > 0.04) {
        const legSwing = stride * 0.85 * runAmt;
        leftLegPivot.rotation.x = legSwing;
        rightLegPivot.rotation.x = -legSwing;
        leftLegPivot.position.y = -1.04 + Math.max(0, stride) * 0.08 * runAmt;
        rightLegPivot.position.y = -1.04 + Math.max(0, -stride) * 0.08 * runAmt;
      } else {
        leftLegPivot.rotation.x += (0 - leftLegPivot.rotation.x) * Math.min(1, dt * 10);
        rightLegPivot.rotation.x += (0 - rightLegPivot.rotation.x) * Math.min(1, dt * 10);
        leftLegPivot.position.y += (-1.04 - leftLegPivot.position.y) * Math.min(1, dt * 10);
        rightLegPivot.position.y += (-1.04 - rightLegPivot.position.y) * Math.min(1, dt * 10);
      }

      // Arm counter-swing during run, cheerful wave/dance when greeting
      if (runAmt > 0.08) {
        leftArmPivot.rotation.x = -stride * 0.8 * runAmt;
        rightArmPivot.rotation.x = stride * 0.8 * runAmt;
        leftArmPivot.rotation.z += (-0.1 - leftArmPivot.rotation.z) * Math.min(1, dt * 8);
        rightArmPivot.rotation.z += (0.1 - rightArmPivot.rotation.z) * Math.min(1, dt * 8);
      } else if (activeWave > 0.04) {
        const waveAngle =
          2.05 + Math.sin(elapsed * (isDancing ? 11.4 : 10.2)) * 0.34;
        rightArmPivot.rotation.z += (waveAngle - rightArmPivot.rotation.z) * Math.min(1, dt * 10);
        rightArmPivot.rotation.x += (-0.28 - rightArmPivot.rotation.x) * Math.min(1, dt * 8);

        if (isDancing) {
          const leftDance = -1.55 - Math.sin(elapsed * 8.2 + Math.PI) * 0.42;
          leftArmPivot.rotation.z += (leftDance - leftArmPivot.rotation.z) * Math.min(1, dt * 9);
        } else {
          leftArmPivot.rotation.z +=
            (Math.sin(elapsed * 1.8) * 0.06 - leftArmPivot.rotation.z) * Math.min(1, dt * 6);
        }
        leftArmPivot.rotation.x += (0 - leftArmPivot.rotation.x) * Math.min(1, dt * 8);
      } else {
        const idleSwing = reducedMotion ? 0 : Math.sin(elapsed * 1.5) * 0.055;
        rightArmPivot.rotation.z += (idleSwing - rightArmPivot.rotation.z) * Math.min(1, dt * 5);
        rightArmPivot.rotation.x += (0 - rightArmPivot.rotation.x) * Math.min(1, dt * 5);
        leftArmPivot.rotation.z += (-idleSwing - leftArmPivot.rotation.z) * Math.min(1, dt * 5);
        leftArmPivot.rotation.x += (0 - leftArmPivot.rotation.x) * Math.min(1, dt * 5);
      }

      // Head tracking + subtle playful tilts
      const targetHeadY = isEntering ? (ent.headLookX || 0) * 0.52 : pointer.x * 0.34;
      const targetHeadX = isEntering
        ? (ent.headLookY || 0) * 0.24 - runAmt * 0.12
        : -pointer.y * 0.2;
      const targetHeadZ = isEntering
        ? ent.headTiltZ || 0
        : activeWave > 0.05
          ? Math.sin(elapsed * (isDancing ? 6.0 : 4.0)) * 0.095 * activeWave - pointer.x * 0.04
          : -pointer.x * 0.05;

      headGroup.rotation.y += (targetHeadY - headGroup.rotation.y) * Math.min(1, dt * 7);
      headGroup.rotation.x += (targetHeadX - headGroup.rotation.x) * Math.min(1, dt * 7);
      headGroup.rotation.z += (targetHeadZ - headGroup.rotation.z) * Math.min(1, dt * 8);

      // Gentle warm bezel glow breathing
      const pulse = Math.sin(elapsed * 2.1) * 0.14;
      visorRingGlowMat.emissiveIntensity = 1.42 + pulse + activeWave * 0.25;
      visorGlowSprite.material.opacity = 0.38 + pulse * 0.15 + activeWave * 0.12;
      visorBounceLight.intensity = 0.68 + pulse * 0.25 + activeWave * 0.2;

      renderer.render(scene, camera);
    };

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      renderFrame(dt, clock.elapsedTime);
    };

    renderFrame(0.016, 0.016);
    if (!reducedMotion) {
      animate();
    }

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('resize', onResize);
      if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current);

      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      faceTexture.dispose();
      shadowTex.dispose();
      haloTex.dispose();
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [entranceRef]);

  const handleClick = () => {
    if (triggerInteractionRef.current) {
      triggerInteractionRef.current();
    }
  };

  return (
    <div className="relative flex h-full w-full items-center justify-center">
      {/* Floating "Hi!" speech bubble */}
      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-none absolute right-[8%] top-[8%] z-20 rounded-2xl border border-[#FF8A3D]/50 bg-[#121010]/90 px-4 py-2 font-display text-sm font-medium tracking-wide text-[#FFF6E8] shadow-[0_12px_32px_rgba(0,0,0,0.58),0_0_24px_rgba(255,126,48,0.28)] backdrop-blur-md transition-all duration-300 sm:right-[10%] sm:top-[6%] ${
          showBubble
            ? 'translate-y-0 scale-100 opacity-100'
            : 'translate-y-2 scale-90 opacity-0'
        }`}
      >
        <span>Hi!</span>
        <span
          aria-hidden="true"
          className="absolute -bottom-1.5 left-4 h-3 w-3 rotate-45 border-b border-r border-[#FF8A3D]/50 bg-[#121010]/90"
        />
      </div>

      {/* Interactive 3D Robot Canvas */}
      <button
        type="button"
        onClick={handleClick}
        aria-label="Tap to make the 3D robot wave hello or dance"
        className="group relative h-full w-full cursor-pointer border-0 bg-transparent p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A3D]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#08080A]"
      >
        <div ref={mountRef} className="h-full w-full" />
        <span className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/[0.08] bg-[#100E10]/75 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#D8CEC4]/80 opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
          Tap to wave
        </span>
      </button>
    </div>
  );
}
