import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

function createMonitorCodeTexture() {
  const width = 640;
  const height = 380;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#0D0D11';
  ctx.fillRect(0, 0, width, height);

  // Subtle top bar
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  ctx.fillRect(0, 0, width, 38);
  ['#8F00FF', '#FBBF24', '#34D399'].forEach((c, i) => {
    ctx.beginPath();
    ctx.arc(24 + i * 18, 19, 5, 0, Math.PI * 2);
    ctx.fillStyle = c;
    ctx.fill();
  });

  // Minimal syntax-highlighted code lines
  const lines = [
    { w: [80, 120, 60], c: ['#E066FF', '#F5F3EF', '#E5B8FF'] },
    { w: [45, 160], c: ['#94949D', '#8F00FF'] },
    { w: [110, 90, 130], c: ['#E5B8FF', '#94949D', '#F5F3EF'] },
    { w: [65, 190], c: ['#E066FF', '#D6D3CD'] },
    { w: [140, 80], c: ['#F5F3EF', '#8F00FF'] },
    { w: [55, 110, 90], c: ['#94949D', '#E5B8FF', '#E066FF'] },
    { w: [95, 150], c: ['#8F00FF', '#F5F3EF'] },
    { w: [70, 80], c: ['#E5B8FF', '#94949D'] },
  ];

  lines.forEach((line, row) => {
    let x = 42;
    const y = 76 + row * 34;
    if (row === 3) {
      ctx.fillStyle = 'rgba(143, 0, 255, 0.09)';
      ctx.fillRect(0, y - 8, width, 26);
    }
    line.w.forEach((segW, j) => {
      ctx.fillStyle = line.c[j];
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.roundRect(x, y, segW, 9, 4);
      ctx.fill();
      x += segW + 14;
    });
  });
  ctx.globalAlpha = 1;

  // Cursor block
  ctx.fillStyle = '#8F00FF';
  ctx.fillRect(310, 178, 8, 16);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export default function DeveloperDeskScene({ sectionRef }) {
  const containerRef = useRef(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSmall = window.innerWidth < 640;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSmall,
        alpha: true,
        powerPreference: isSmall ? 'low-power' : 'high-performance',
      });
    } catch {
      setFallback(true);
      return undefined;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(0.4, 1.55, 5.2);
    camera.lookAt(0, 0.35, 0);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSmall ? 1.5 : 2));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.35;
    roomEnv.dispose();
    pmrem.dispose();

    const geometries = [];
    const materials = [];
    const textures = [];
    const tGeo = (g) => (geometries.push(g), g);
    const tMat = (m) => (materials.push(m), m);

    // --- Studio Dramatic Lighting (charcoal + warm orange-red) ---
    scene.add(new THREE.HemisphereLight(0xf5f3ef, 0x0a0a0c, 0.45));

    const keyLight = new THREE.DirectionalLight(0xfff1e6, 1.7);
    keyLight.position.set(4, 5, 4);
    scene.add(keyLight);

    const flameRim = new THREE.DirectionalLight(0xff4d2e, 2.2);
    flameRim.position.set(-4, 2.2, -3);
    scene.add(flameRim);

    const monitorLight = new THREE.PointLight(0xff6b35, 1.8, 3.8);
    monitorLight.position.set(0, 0.78, -0.35);
    scene.add(monitorLight);

    // --- Materials ---
    const deskMat = tMat(new THREE.MeshStandardMaterial({ color: 0x16161a, metalness: 0.45, roughness: 0.38 }));
    const metalMat = tMat(new THREE.MeshStandardMaterial({ color: 0x26262d, metalness: 0.82, roughness: 0.28 }));
    const charMat = tMat(new THREE.MeshStandardMaterial({ color: 0x1f1f24, metalness: 0.25, roughness: 0.55 }));
    const skinMat = tMat(new THREE.MeshStandardMaterial({ color: 0xc29274, metalness: 0.08, roughness: 0.65 }));
    const flameMat = tMat(new THREE.MeshStandardMaterial({ color: 0xff4d2e, emissive: 0xff4d2e, emissiveIntensity: 1.4, roughness: 0.25 }));

    const root = new THREE.Group();
    scene.add(root);

    // --- Sleek Floating Desk ---
    const deskTop = new THREE.Mesh(tGeo(new RoundedBoxGeometry(3.1, 0.1, 1.65, 3, 0.03)), deskMat);
    deskTop.position.set(0, 0, 0);
    root.add(deskTop);

    // Subtle front flame accent strip
    const strip = new THREE.Mesh(tGeo(new RoundedBoxGeometry(2.8, 0.014, 0.018, 2, 0.006)), flameMat);
    strip.position.set(0, 0, 0.825);
    root.add(strip);

    // Desk legs
    const legGeo = tGeo(new THREE.CylinderGeometry(0.035, 0.028, 1.15, 12));
    [[-1.32, -0.62], [1.32, -0.62], [-1.32, 0.62], [1.32, 0.62]].forEach(([x, z]) => {
      const leg = new THREE.Mesh(legGeo, metalMat);
      leg.position.set(x, -0.62, z);
      root.add(leg);
    });

    // --- Monitor & Stand ---
    const standBase = new THREE.Mesh(tGeo(new RoundedBoxGeometry(0.46, 0.03, 0.3, 2, 0.01)), metalMat);
    standBase.position.set(0, 0.06, -0.52);
    root.add(standBase);
    const standPole = new THREE.Mesh(tGeo(new RoundedBoxGeometry(0.08, 0.42, 0.05, 2, 0.01)), metalMat);
    standPole.position.set(0, 0.26, -0.56);
    root.add(standPole);

    const monitorBody = new THREE.Mesh(tGeo(new RoundedBoxGeometry(1.72, 1.0, 0.06, 3, 0.025)), metalMat);
    monitorBody.position.set(0, 0.78, -0.5);
    root.add(monitorBody);

    const screenTex = createMonitorCodeTexture();
    if (screenTex) textures.push(screenTex);
    const screen = new THREE.Mesh(
      tGeo(new THREE.PlaneGeometry(1.62, 0.9)),
      tMat(new THREE.MeshBasicMaterial({ map: screenTex || undefined, color: screenTex ? 0xffffff : 0x0d0d11 }))
    );
    screen.position.set(0, 0.78, -0.468);
    root.add(screen);

    // --- Keyboard & Mouse ---
    const kb = new THREE.Mesh(tGeo(new RoundedBoxGeometry(0.86, 0.035, 0.32, 2, 0.01)), metalMat);
    kb.position.set(0, 0.068, 0.08);
    root.add(kb);
    const kbGlow = new THREE.Mesh(
      tGeo(new THREE.PlaneGeometry(0.78, 0.24)),
      tMat(new THREE.MeshBasicMaterial({ color: 0xff4d2e, transparent: true, opacity: 0.28 }))
    );
    kbGlow.rotation.x = -Math.PI / 2;
    kbGlow.position.set(0, 0.087, 0.08);
    root.add(kbGlow);

    const mouse = new THREE.Mesh(tGeo(new THREE.CapsuleGeometry(0.045, 0.06, 6, 12)), deskMat);
    mouse.rotation.x = Math.PI / 2;
    mouse.position.set(0.62, 0.075, 0.12);
    root.add(mouse);

    // --- Minimal Desk Lamp ---
    const lampBase = new THREE.Mesh(tGeo(new THREE.CylinderGeometry(0.14, 0.16, 0.04, 16)), metalMat);
    lampBase.position.set(-1.12, 0.07, -0.35);
    root.add(lampBase);
    const lampArm = new THREE.Mesh(tGeo(new THREE.CylinderGeometry(0.022, 0.022, 0.85, 10)), metalMat);
    lampArm.position.set(-1.05, 0.45, -0.32);
    lampArm.rotation.z = -0.25;
    root.add(lampArm);
    const lampShade = new THREE.Mesh(tGeo(new THREE.ConeGeometry(0.16, 0.22, 16, 1, true)), metalMat);
    lampShade.position.set(-0.9, 0.86, -0.26);
    lampShade.rotation.z = -0.7;
    root.add(lampShade);
    const lampBulb = new THREE.Mesh(tGeo(new THREE.SphereGeometry(0.055, 12, 12)), flameMat);
    lampBulb.position.set(-0.84, 0.81, -0.26);
    root.add(lampBulb);

    // --- Stylized Seated Developer Character (typing at desk) ---
    const chair = new THREE.Group();
    chair.position.set(0, -0.2, 0.92);
    root.add(chair);
    const chairSeat = new THREE.Mesh(tGeo(new RoundedBoxGeometry(0.76, 0.1, 0.66, 3, 0.04)), charMat);
    chairSeat.position.set(0, -0.28, 0);
    chair.add(chairSeat);
    const chairBack = new THREE.Mesh(tGeo(new RoundedBoxGeometry(0.74, 0.88, 0.1, 3, 0.04)), charMat);
    chairBack.position.set(0, 0.22, 0.34);
    chair.add(chairBack);

    const torsoGroup = new THREE.Group();
    torsoGroup.position.set(0, 0.08, 0.86);
    root.add(torsoGroup);

    const torso = new THREE.Mesh(tGeo(new RoundedBoxGeometry(0.58, 0.68, 0.34, 4, 0.12)), charMat);
    torso.position.set(0, 0.12, 0);
    torso.rotation.x = 0.12;
    torsoGroup.add(torso);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.66, -0.05);
    torsoGroup.add(headGroup);

    const head = new THREE.Mesh(tGeo(new THREE.SphereGeometry(0.24, 24, 20)), skinMat);
    headGroup.add(head);

    // Stylized dark hair silhouette
    const hair = new THREE.Mesh(tGeo(new THREE.SphereGeometry(0.255, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.62)), charMat);
    hair.position.set(0, 0.04, 0.03);
    hair.rotation.x = -0.25;
    headGroup.add(hair);

    // Arms & animated typing hands
    const leftArmGroup = new THREE.Group();
    leftArmGroup.position.set(-0.34, 0.34, -0.1);
    torsoGroup.add(leftArmGroup);
    const armGeo = tGeo(new THREE.CapsuleGeometry(0.068, 0.44, 8, 12));
    const lArm = new THREE.Mesh(armGeo, charMat);
    lArm.rotation.x = 1.25;
    lArm.rotation.z = -0.2;
    lArm.position.set(0.08, -0.18, -0.26);
    leftArmGroup.add(lArm);
    const handGeo = tGeo(new THREE.SphereGeometry(0.058, 12, 12));
    const lHand = new THREE.Mesh(handGeo, skinMat);
    lHand.position.set(0.14, -0.16, -0.56);
    leftArmGroup.add(lHand);

    const rightArmGroup = new THREE.Group();
    rightArmGroup.position.set(0.34, 0.34, -0.1);
    torsoGroup.add(rightArmGroup);
    const rArm = new THREE.Mesh(armGeo, charMat);
    rArm.rotation.x = 1.25;
    rArm.rotation.z = 0.2;
    rArm.position.set(-0.08, -0.18, -0.26);
    rightArmGroup.add(rArm);
    const rHand = new THREE.Mesh(handGeo, skinMat);
    rHand.position.set(-0.14, -0.16, -0.56);
    rightArmGroup.add(rHand);

    // --- Floating Abstract Programming Elements ---
    const floaters = [];
    const floaterSpecs = [
      { geo: tGeo(new THREE.OctahedronGeometry(0.11, 0)), pos: [1.35, 1.02, -0.25], color: 0xff4d2e },
      { geo: tGeo(new THREE.TorusGeometry(0.14, 0.022, 10, 28)), pos: [-1.42, 1.18, -0.45], color: 0xf5f3ef },
      { geo: tGeo(new THREE.BoxGeometry(0.14, 0.14, 0.14)), pos: [1.15, 0.55, 0.35], color: 0xff7a52 },
    ];
    floaterSpecs.forEach((f) => {
      const mat = tMat(new THREE.MeshStandardMaterial({ color: f.color, metalness: 0.5, roughness: 0.28, wireframe: true }));
      const mesh = new THREE.Mesh(f.geo, mat);
      mesh.position.set(...f.pos);
      root.add(mesh);
      floaters.push({ mesh, baseY: f.pos[1] });
    });

    const updateSize = () => {
      const w = container.clientWidth || 440;
      const h = container.clientHeight || 380;
      camera.aspect = w / Math.max(h, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    updateSize();

    const ro = new ResizeObserver(updateSize);
    ro.observe(container);

    const targetPtr = { x: 0, y: 0 };
    const currentPtr = { x: 0, y: 0 };
    let scrollFactor = 0;

    const onPointer = (e) => {
      targetPtr.x = (e.clientX / window.innerWidth) * 2 - 1;
      targetPtr.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    const onScroll = () => {
      const targetEl = sectionRef?.current || container;
      const rect = targetEl.getBoundingClientRect();
      const progress = Math.min(Math.max(1 - rect.bottom / (window.innerHeight + rect.height), 0), 1);
      scrollFactor = progress;
    };

    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    let isVisible = false;
    const io = new IntersectionObserver(
      (entries) => { isVisible = entries[0]?.isIntersecting ?? false; },
      { threshold: 0.02 }
    );
    io.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (!isVisible) return;

      const t = clock.getElapsedTime();
      const speed = reducedMotion ? 0.1 : 1;

      currentPtr.x += (targetPtr.x - currentPtr.x) * 0.05;
      currentPtr.y += (targetPtr.y - currentPtr.y) * 0.05;

      // Scroll-controlled camera arc + subtle mouse parallax
      const angle = (scrollFactor - 0.5) * 0.72 + currentPtr.x * 0.18;
      camera.position.x = Math.sin(angle) * 5.1;
      camera.position.z = Math.cos(angle) * 5.1;
      camera.position.y = 1.48 + currentPtr.y * 0.35 + (scrollFactor - 0.5) * 0.25;
      camera.lookAt(0, 0.32, -0.05);

      // Natural typing motion
      leftArmGroup.rotation.x = Math.sin(t * 7.2 * speed) * 0.045 * speed;
      rightArmGroup.rotation.x = Math.sin(t * 7.2 * speed + 2.4) * 0.045 * speed;
      torsoGroup.scale.y = 1 + Math.sin(t * 1.8 * speed) * 0.015 * speed;
      headGroup.rotation.x = 0.1 + Math.sin(t * 1.2 * speed) * 0.03 * speed;

      // Floating geometric programming accents
      floaters.forEach((f, idx) => {
        f.mesh.position.y = f.baseY + Math.sin(t * 1.2 * speed + idx * 1.9) * 0.09 * speed;
        f.mesh.rotation.y = t * 0.55 * speed;
        f.mesh.rotation.x = t * 0.35 * speed;
      });

      // Subtle screen glow pulse
      monitorLight.intensity = 1.7 + Math.sin(t * 2.1 * speed) * 0.2 * speed;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('scroll', onScroll);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [sectionRef]);

  if (fallback) {
    return (
      <div className="flex h-full w-full items-center justify-center rounded-3xl border border-white/[0.08] bg-[#0D0D10] p-8 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#E066FF]">
          Interactive Developer Workspace
        </p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      aria-label="Interactive 3D developer character typing at a desk"
      className="h-full w-full [&>canvas]:block [&>canvas]:h-full [&>canvas]:w-full"
    />
  );
}
