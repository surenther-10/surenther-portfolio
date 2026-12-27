import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export default function ContactOrb() {
  const containerRef = useRef(null);
  const [fallback, setFallback] = useState(false);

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
        powerPreference: 'low-power',
      });
    } catch {
      setFallback(true);
      return undefined;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 50);
    camera.position.set(0, 0, 5.2);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const group = new THREE.Group();
    scene.add(group);

    // Delicate latitude-longitude wireframe sphere
    const sphereGeo = new THREE.SphereGeometry(1.75, 28, 18);
    const wireGeo = new THREE.WireframeGeometry(sphereGeo);
    const wireMat = new THREE.LineBasicMaterial({
      color: 0x93c5fd,
      transparent: true,
      opacity: 0.11,
    });
    const wireSphere = new THREE.LineSegments(wireGeo, wireMat);
    group.add(wireSphere);

    // Secondary subtle champagne halo ring
    const ringGeo = new THREE.TorusGeometry(2.25, 0.008, 8, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xe5c9a2,
      transparent: true,
      opacity: 0.18,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.set(1.22, 0.35, 0);
    group.add(ring);

    const updateSize = () => {
      const width = container.clientWidth || 600;
      const height = container.clientHeight || 400;
      camera.aspect = width / Math.max(height, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    updateSize();

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);

    let isVisible = false;
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? false;
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      if (!isVisible) return;

      const t = clock.getElapsedTime();
      const speed = reducedMotion ? 0.1 : 1;

      wireSphere.rotation.y = t * 0.08 * speed;
      wireSphere.rotation.x = Math.sin(t * 0.15) * 0.12 * speed + 0.25;
      ring.rotation.z = -t * 0.06 * speed;

      renderer.render(scene, camera);
    };
    tick();

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      observer.disconnect();
      sphereGeo.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (fallback) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
      >
        <div className="h-[340px] w-[340px] rounded-full border border-[#93c5fd]/15 bg-radial from-[#93c5fd]/10 to-transparent blur-xl" />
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
