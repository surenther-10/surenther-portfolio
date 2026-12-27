import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

function createSoftDotTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const gradient = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.28, 'rgba(219,234,254,0.75)');
  gradient.addColorStop(0.65, 'rgba(147,197,253,0.18)');
  gradient.addColorStop(1, 'rgba(147,197,253,0)');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export default function HeroScene() {
  const containerRef = useRef(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return undefined;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0, 7.6);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    // Subtle atmospheric lighting
    const ambientLight = new THREE.AmbientLight(0xdbeafe, 0.45);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0x93c5fd, 1.8);
    keyLight.position.set(5, 4, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe5c9a2, 1.15);
    rimLight.position.set(-5, -3, -4);
    scene.add(rimLight);

    const pointGlow = new THREE.PointLight(0x60a5fa, 1.2, 14);
    pointGlow.position.set(1.5, 1, 2.5);
    scene.add(pointGlow);

    // Root sculptural group
    const sculpture = new THREE.Group();
    scene.add(sculpture);

    // Track disposable resources cleanly
    const geometries = [];
    const materials = [];
    const textures = [];

    // 1. Inner faceted dark obsidian core (subtle behind portrait on desktop)
    const coreGeo = new THREE.IcosahedronGeometry(1.12, 1);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x0b0f1a,
      metalness: 0.72,
      roughness: 0.24,
      flatShading: true,
      transparent: true,
      opacity: 0.48,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    sculpture.add(coreMesh);
    geometries.push(coreGeo);
    materials.push(coreMat);

    // 2. Crisp inner edge highlights
    const innerEdgeGeo = new THREE.EdgesGeometry(coreGeo);
    const innerEdgeMat = new THREE.LineBasicMaterial({
      color: 0x93c5fd,
      transparent: true,
      opacity: 0.22,
    });
    const innerEdges = new THREE.LineSegments(innerEdgeGeo, innerEdgeMat);
    coreMesh.add(innerEdges);
    geometries.push(innerEdgeGeo);
    materials.push(innerEdgeMat);

    // 3. Outer geodesic architectural lattice
    const shellBaseGeo = new THREE.IcosahedronGeometry(1.58, 1);
    const shellEdgeGeo = new THREE.EdgesGeometry(shellBaseGeo);
    const shellEdgeMat = new THREE.LineBasicMaterial({
      color: 0xcbd5e1,
      transparent: true,
      opacity: 0.14,
    });
    const outerShell = new THREE.LineSegments(shellEdgeGeo, shellEdgeMat);
    sculpture.add(outerShell);
    geometries.push(shellBaseGeo, shellEdgeGeo);
    materials.push(shellEdgeMat);

    // 4. Precision orbital rings with subtle orbiting nodes
    const ringConfigs = [
      {
        radius: 2.08,
        tube: 0.008,
        color: 0x93c5fd,
        opacity: 0.34,
        rotX: 1.18,
        rotY: 0.42,
        rotZ: 0.1,
        nodeAngle: 0.6,
        nodeColor: 0xdbeafe,
      },
      {
        radius: 2.48,
        tube: 0.006,
        color: 0xe5c9a2,
        opacity: 0.24,
        rotX: 1.48,
        rotY: -0.62,
        rotZ: 0.35,
        nodeAngle: 2.7,
        nodeColor: 0xe5c9a2,
      },
      {
        radius: 2.86,
        tube: 0.005,
        color: 0xa5b4fc,
        opacity: 0.14,
        rotX: 0.92,
        rotY: 0.95,
        rotZ: -0.25,
        nodeAngle: 4.5,
        nodeColor: 0xc7d2fe,
      },
    ];

    const ringGroups = [];
    const nodeGeo = new THREE.SphereGeometry(0.036, 12, 12);
    geometries.push(nodeGeo);

    ringConfigs.forEach((cfg) => {
      const group = new THREE.Group();
      group.rotation.set(cfg.rotX, cfg.rotY, cfg.rotZ);

      const torusGeo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 12, 128);
      const torusMat = new THREE.MeshBasicMaterial({
        color: cfg.color,
        transparent: true,
        opacity: cfg.opacity,
      });
      const torus = new THREE.Mesh(torusGeo, torusMat);
      group.add(torus);
      geometries.push(torusGeo);
      materials.push(torusMat);

      const nodeMat = new THREE.MeshBasicMaterial({
        color: cfg.nodeColor,
        transparent: true,
        opacity: 0.9,
      });
      const node = new THREE.Mesh(nodeGeo, nodeMat);
      node.position.set(
        Math.cos(cfg.nodeAngle) * cfg.radius,
        Math.sin(cfg.nodeAngle) * cfg.radius,
        0
      );
      group.add(node);
      materials.push(nodeMat);

      sculpture.add(group);
      ringGroups.push(group);
    });

    // 5. Soft depth dust / starfield particles
    const particleCount = 190;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const palette = [
      new THREE.Color(0xdbeafe),
      new THREE.Color(0x93c5fd),
      new THREE.Color(0xe5c9a2),
      new THREE.Color(0x94a3b8),
    ];

    for (let i = 0; i < particleCount; i += 1) {
      const i3 = i * 3;
      const radius = 3.1 + Math.random() * 6.8;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i3] = radius * Math.sin(phi) * Math.cos(theta) * 1.35;
      positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.92;
      positions[i3 + 2] = radius * Math.cos(phi) - 1.5;

      const c = palette[Math.floor(Math.random() * palette.length)];
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;
    }

    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(positions, 3)
    );
    particlesGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const dotTexture = createSoftDotTexture();
    if (dotTexture) textures.push(dotTexture);

    const particlesMat = new THREE.PointsMaterial({
      size: 0.085,
      map: dotTexture || undefined,
      vertexColors: true,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particlesGeo, particlesMat);
    scene.add(particles);
    geometries.push(particlesGeo);
    materials.push(particlesMat);

    // Responsive layout tuning
    let baseSculptureX = 1.95;
    let baseSculptureY = 0.05;
    let baseScale = 1;

    const updateSize = () => {
      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;
      camera.aspect = width / Math.max(height, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);

      if (width < 640) {
        baseSculptureX = 0;
        baseSculptureY = 0.55;
        baseScale = 0.62;
      } else if (width < 1024) {
        baseSculptureX = 0.4;
        baseSculptureY = 0.15;
        baseScale = 0.78;
      } else if (width < 1280) {
        baseSculptureX = 1.55;
        baseSculptureY = 0;
        baseScale = 0.92;
      } else {
        baseSculptureX = 1.98;
        baseSculptureY = 0.04;
        baseScale = 1.02;
      }

      sculpture.scale.setScalar(baseScale);
      sculpture.position.x = baseSculptureX;
      sculpture.position.y = baseSculptureY;
    };

    updateSize();

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);

    // Interactive pointer & scroll tracking
    const targetPointer = { x: 0, y: 0 };
    const currentPointer = { x: 0, y: 0 };
    let scrollProgress = 0;

    const handlePointerMove = (e) => {
      targetPointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      targetPointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };

    const handleScroll = () => {
      const heroHeight = container.clientHeight || window.innerHeight;
      scrollProgress = Math.min(Math.max(window.scrollY / heroHeight, 0), 1.5);
    };

    window.addEventListener('pointermove', handlePointerMove, {
      passive: true,
    });
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    // Pause render loop when scrolled offscreen for smooth performance
    let isVisible = true;
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 }
    );
    observer.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    const renderFrame = () => {
      rafId = window.requestAnimationFrame(renderFrame);
      if (!isVisible) return;

      const elapsed = clock.getElapsedTime();

      currentPointer.x += (targetPointer.x - currentPointer.x) * 0.045;
      currentPointer.y += (targetPointer.y - currentPointer.y) * 0.045;

      const motionFactor = reducedMotion ? 0.12 : 1;

      coreMesh.rotation.y = elapsed * 0.18 * motionFactor + currentPointer.x * 0.35;
      coreMesh.rotation.x = elapsed * 0.11 * motionFactor - currentPointer.y * 0.25;

      outerShell.rotation.y = -elapsed * 0.09 * motionFactor + currentPointer.x * 0.22;
      outerShell.rotation.z = elapsed * 0.06 * motionFactor;

      ringGroups[0].rotation.z += 0.0022 * motionFactor;
      ringGroups[1].rotation.z -= 0.0017 * motionFactor;
      ringGroups[2].rotation.z += 0.0012 * motionFactor;

      sculpture.position.x = baseSculptureX + currentPointer.x * 0.26;
      sculpture.position.y =
        baseSculptureY +
        currentPointer.y * 0.18 +
        Math.sin(elapsed * 0.65) * 0.08 * motionFactor -
        scrollProgress * 0.65;
      sculpture.rotation.x = currentPointer.y * -0.1 + scrollProgress * 0.25;
      sculpture.rotation.y = currentPointer.x * 0.14;

      particles.rotation.y = elapsed * 0.018 * motionFactor + currentPointer.x * 0.04;
      particles.rotation.x = -currentPointer.y * 0.03;

      camera.position.z = 7.6 + scrollProgress * 0.9;

      renderer.render(scene, camera);
    };

    renderFrame();

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      observer.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();

      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglUnavailable) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="animate-pulse-soft absolute right-[8%] top-1/2 h-[420px] w-[420px] -translate-y-1/2 rounded-full border border-white/10 bg-radial from-[#93c5fd]/15 via-[#0b0d12]/30 to-transparent blur-2xl" />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full overflow-hidden [&>canvas]:block [&>canvas]:h-full [&>canvas]:w-full"
    />
  );
}
