import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const FONT_MONO = '"JetBrains Mono", ui-monospace, SFMono-Regular, Consolas, monospace';

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawSyntaxLine(ctx, tokens, x, y) {
  let cursorX = x;
  tokens.forEach(({ text, color }) => {
    ctx.fillStyle = color;
    ctx.fillText(text, cursorX, y);
    cursorX += ctx.measureText(text).width;
  });
}

function createJavaScreenTexture() {
  const width = 1024;
  const height = 640;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#0C1220');
  bg.addColorStop(0.55, '#090D16');
  bg.addColorStop(1, '#070A11');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle corner cyan radial glow inside screen
  const glow = ctx.createRadialGradient(width * 0.78, height * 0.22, 10, width * 0.78, height * 0.22, 340);
  glow.addColorStop(0, 'rgba(103,232,249,0.12)');
  glow.addColorStop(1, 'rgba(103,232,249,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Top IDE window bar
  ctx.fillStyle = 'rgba(255,255,255,0.035)';
  ctx.fillRect(0, 0, width, 62);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(0, 62, width, 1.5);

  // Traffic light dots
  const dotColors = ['#F87171', '#FBBF24', '#34D399'];
  dotColors.forEach((c, idx) => {
    ctx.beginPath();
    ctx.arc(38 + idx * 24, 31, 7, 0, Math.PI * 2);
    ctx.fillStyle = c;
    ctx.globalAlpha = 0.85;
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  // Active tab
  roundRectPath(ctx, 130, 14, 178, 36, 10);
  ctx.fillStyle = 'rgba(147,197,253,0.12)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(147,197,253,0.28)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.font = `500 20px ${FONT_MONO}`;
  ctx.fillStyle = '#E0F2FE';
  ctx.fillText('Main.java', 166, 39);

  // Subtle side accent label
  ctx.fillStyle = 'rgba(229,201,162,0.72)';
  ctx.font = `400 16px ${FONT_MONO}`;
  ctx.fillText('Java', width - 86, 37);

  // Line numbers gutter
  ctx.fillStyle = 'rgba(255,255,255,0.015)';
  ctx.fillRect(0, 64, 78, height - 110);
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  ctx.fillRect(78, 64, 1.5, height - 110);

  // Crisp readable Java code snippet
  const kw = '#93C5FD';
  const type = '#67E8F9';
  const str = '#E5C9A2';
  const fn = '#F8FAFC';
  const muted = '#94A3B8';
  const num = '#A5B4FC';

  const lines = [
    [
      { text: 'public class ', color: kw },
      { text: 'Main', color: type },
      { text: ' {', color: muted },
    ],
    [],
    [
      { text: '    public static void ', color: kw },
      { text: 'main', color: fn },
      { text: '(', color: muted },
      { text: 'String', color: type },
      { text: '[] args) {', color: muted },
    ],
    [
      { text: '        String ', color: type },
      { text: 'focus', color: fn },
      { text: ' = ', color: muted },
      { text: '"Java Fundamentals"', color: str },
      { text: ';', color: muted },
    ],
    [
      { text: '        boolean ', color: kw },
      { text: 'learning', color: fn },
      { text: ' = ', color: muted },
      { text: 'true', color: num },
      { text: ';', color: muted },
    ],
    [],
    [
      { text: '        if ', color: kw },
      { text: '(learning) {', color: muted },
    ],
    [
      { text: '            System.out.', color: muted },
      { text: 'println', color: fn },
      { text: '(', color: muted },
      { text: '"Building with "', color: str },
      { text: ' + focus);', color: muted },
    ],
    [
      { text: '        }', color: muted },
    ],
    [
      { text: '    }', color: muted },
    ],
    [
      { text: '}', color: muted },
    ],
  ];

  ctx.font = `400 22px ${FONT_MONO}`;
  const startY = 128;
  const lineH = 40;

  lines.forEach((tokens, i) => {
    const y = startY + i * lineH;
    ctx.fillStyle = 'rgba(148,163,184,0.34)';
    ctx.textAlign = 'right';
    ctx.fillText(String(i + 1), 60, y);
    ctx.textAlign = 'left';

    if (i === 7) {
      ctx.fillStyle = 'rgba(147,197,253,0.06)';
      ctx.fillRect(80, y - 27, width - 80, lineH);
    }
    if (tokens.length) {
      drawSyntaxLine(ctx, tokens, 108, y);
    }
  });

  // Blinking cursor bar at end of line 8
  ctx.fillStyle = '#67E8F9';
  ctx.fillRect(816, startY + 7 * lineH - 21, 3, 27);

  // Subtle status bar
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  ctx.fillRect(0, height - 44, width, 44);
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  ctx.fillRect(0, height - 44, width, 1.5);
  ctx.font = `400 15px ${FONT_MONO}`;
  ctx.fillStyle = '#67E8F9';
  ctx.fillText('● Ready', 28, height - 17);
  ctx.fillStyle = 'rgba(148,163,184,0.6)';
  ctx.fillText('UTF-8   LF   Java', width - 190, height - 17);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function createCodeCardTexture({ filename, badge, accent, lines }) {
  const width = 560;
  const height = 300;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  roundRectPath(ctx, 4, 4, width - 8, height - 8, 28);
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, 'rgba(13, 18, 30, 0.94)');
  bg.addColorStop(1, 'rgba(7, 10, 18, 0.96)');
  ctx.fillStyle = bg;
  ctx.fill();

  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Header divider
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(28, 66, width - 56, 1.5);

  // Dot + filename + badge
  ctx.beginPath();
  ctx.arc(44, 38, 6, 0, Math.PI * 2);
  ctx.fillStyle = accent;
  ctx.fill();

  ctx.font = `500 21px ${FONT_MONO}`;
  ctx.fillStyle = '#F1F5F9';
  ctx.fillText(filename, 64, 45);

  ctx.font = `500 15px ${FONT_MONO}`;
  ctx.fillStyle = accent;
  ctx.textAlign = 'right';
  ctx.fillText(badge, width - 34, 43);
  ctx.textAlign = 'left';

  ctx.font = `400 22px ${FONT_MONO}`;
  lines.forEach((tokens, idx) => {
    drawSyntaxLine(ctx, tokens, 36, 118 + idx * 42);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function createTerminalTexture() {
  const width = 520;
  const height = 190;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  roundRectPath(ctx, 4, 4, width - 8, height - 8, 24);
  ctx.fillStyle = 'rgba(8, 11, 20, 0.95)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(147, 197, 253, 0.45)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.font = `500 15px ${FONT_MONO}`;
  ctx.fillStyle = 'rgba(148,163,184,0.65)';
  ctx.fillText('TERMINAL', 30, 36);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(26, 48, width - 52, 1.5);

  ctx.font = `400 20px ${FONT_MONO}`;
  drawSyntaxLine(
    ctx,
    [
      { text: '$ ', color: '#67E8F9' },
      { text: 'javac Main.java', color: '#E2E8F0' },
    ],
    30,
    88
  );
  drawSyntaxLine(
    ctx,
    [
      { text: '$ ', color: '#67E8F9' },
      { text: 'java Main', color: '#E2E8F0' },
    ],
    30,
    126
  );
  drawSyntaxLine(
    ctx,
    [
      { text: '✓ ', color: '#34D399' },
      { text: 'Building with Java Fundamentals', color: '#E5C9A2' },
    ],
    30,
    162
  );

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function createSoftGlowTexture(innerRgba, midRgba) {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  grad.addColorStop(0, innerRgba);
  grad.addColorStop(0.45, midRgba);
  grad.addColorStop(1, 'rgba(6,7,10,0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export default function HeroWorkspaceScene() {
  const containerRef = useRef(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const isSmallScreen = window.innerWidth < 640;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSmallScreen,
        alpha: true,
        powerPreference: isSmallScreen ? 'low-power' : 'high-performance',
      });
    } catch {
      setFallback(true);
      return undefined;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(0, 0.35, 6.4);

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, isSmallScreen ? 1.5 : 2)
    );
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    // Subtle studio metallic reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.42;
    roomEnv.dispose();
    pmrem.dispose();

    const geometries = [];
    const materials = [];
    const textures = [];
    const trackGeo = (g) => {
      geometries.push(g);
      return g;
    };
    const trackMat = (m) => {
      materials.push(m);
      return m;
    };
    const trackTex = (t) => {
      if (t) textures.push(t);
      return t;
    };

    // --- Balanced Blue, Cyan & Warm White Lighting ---
    scene.add(new THREE.HemisphereLight(0xdbeafe, 0x090d16, 0.65));

    const warmKey = new THREE.DirectionalLight(0xfff5e4, 1.9);
    warmKey.position.set(4.5, 5.2, 5.0);
    scene.add(warmKey);

    const blueFill = new THREE.DirectionalLight(0x60a5fa, 1.8);
    blueFill.position.set(-4.5, 2.2, 3.2);
    scene.add(blueFill);

    const cyanRim = new THREE.DirectionalLight(0x67e8f9, 1.6);
    cyanRim.position.set(2.2, 1.5, -4.5);
    scene.add(cyanRim);

    const screenGlowLight = new THREE.PointLight(0x60a5fa, 1.45, 3.8);
    screenGlowLight.position.set(0, 0.65, 0.6);
    scene.add(screenGlowLight);

    // --- Root Stage ---
    const workspace = new THREE.Group();
    workspace.position.y = 0.02;
    scene.add(workspace);

    // Shared aluminum & dark materials
    const chassisMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x161b26,
        metalness: 0.72,
        roughness: 0.28,
      })
    );
    const rimMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        metalness: 0.85,
        roughness: 0.22,
      })
    );
    const keycapMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x0c1018,
        metalness: 0.35,
        roughness: 0.55,
      })
    );
    const bezelMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x090c14,
        metalness: 0.55,
        roughness: 0.22,
      })
    );

    // =========================================================================
    // 1. CENTRAL FLOATING 3D DEVELOPER LAPTOP
    // =========================================================================
    const laptopGroup = new THREE.Group();
    laptopGroup.position.set(0, -0.25, 0.15);
    workspace.add(laptopGroup);

    // Lower deck base
    const baseGeo = trackGeo(new RoundedBoxGeometry(2.42, 0.095, 1.64, 4, 0.04));
    const base = new THREE.Mesh(baseGeo, chassisMat);
    laptopGroup.add(base);

    // Subtle metallic chamfer trim strip along front edge
    const edgeGeo = trackGeo(new RoundedBoxGeometry(2.38, 0.016, 0.02, 2, 0.008));
    const frontEdge = new THREE.Mesh(edgeGeo, rimMat);
    frontEdge.position.set(0, 0.012, 0.815);
    laptopGroup.add(frontEdge);

    // Subtle keyboard recess & minimalist sculpted keycap rows
    const wellGeo = trackGeo(new RoundedBoxGeometry(2.02, 0.014, 0.78, 2, 0.006));
    const keyWell = new THREE.Mesh(wellGeo, bezelMat);
    keyWell.position.set(0, 0.046, -0.18);
    laptopGroup.add(keyWell);

    const rowGeo = trackGeo(new RoundedBoxGeometry(1.88, 0.022, 0.105, 2, 0.008));
    for (let r = 0; r < 4; r += 1) {
      const row = new THREE.Mesh(rowGeo, keycapMat);
      row.position.set(0, 0.056, -0.44 + r * 0.17);
      laptopGroup.add(row);
    }

    // Subtle cyan backlit strip behind keys
    const backlightGeo = trackGeo(new THREE.PlaneGeometry(1.94, 0.7));
    const backlightMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x67e8f9,
        transparent: true,
        opacity: 0.075,
      })
    );
    const backlight = new THREE.Mesh(backlightGeo, backlightMat);
    backlight.rotation.x = -Math.PI / 2;
    backlight.position.set(0, 0.054, -0.18);
    laptopGroup.add(backlight);

    // Trackpad
    const padGeo = trackGeo(new RoundedBoxGeometry(0.76, 0.008, 0.46, 2, 0.004));
    const pad = new THREE.Mesh(padGeo, bezelMat);
    pad.position.set(0, 0.048, 0.46);
    laptopGroup.add(pad);

    // Hinge bar
    const hingeGeo = trackGeo(new THREE.CylinderGeometry(0.04, 0.04, 1.88, 16));
    const hinge = new THREE.Mesh(hingeGeo, bezelMat);
    hinge.rotation.z = Math.PI / 2;
    hinge.position.set(0, 0.06, -0.78);
    laptopGroup.add(hinge);

    // Laptop Lid / Screen Assembly (angled cleanly toward viewer)
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.06, -0.78);
    lidPivot.rotation.x = -0.22;
    laptopGroup.add(lidPivot);

    const lidGeo = trackGeo(new RoundedBoxGeometry(2.42, 1.56, 0.065, 4, 0.032));
    const lid = new THREE.Mesh(lidGeo, chassisMat);
    lid.position.set(0, 0.78, 0);
    lidPivot.add(lid);

    // Screen Bezel
    const innerBezelGeo = trackGeo(new THREE.PlaneGeometry(2.3, 1.44));
    const innerBezel = new THREE.Mesh(innerBezelGeo, bezelMat);
    innerBezel.position.set(0, 0.78, 0.034);
    lidPivot.add(innerBezel);

    // High-DPI Java Code Editor Display
    const javaTex = trackTex(createJavaScreenTexture());
    const screenGeo = trackGeo(new THREE.PlaneGeometry(2.2, 1.36));
    const screenMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: javaTex || undefined,
        color: javaTex ? 0xffffff : 0x0c1220,
      })
    );
    const screen = new THREE.Mesh(screenGeo, screenMat);
    screen.position.set(0, 0.78, 0.037);
    lidPivot.add(screen);

    // Delicate glowing perimeter edge around display
    const screenEdgeGeo = trackGeo(new THREE.EdgesGeometry(new THREE.PlaneGeometry(2.24, 1.4)));
    const screenEdgeMat = trackMat(
      new THREE.LineBasicMaterial({
        color: 0x93c5fd,
        transparent: true,
        opacity: 0.36,
      })
    );
    const screenEdge = new THREE.LineSegments(screenEdgeGeo, screenEdgeMat);
    screenEdge.position.set(0, 0.78, 0.038);
    lidPivot.add(screenEdge);

    // =========================================================================
    // 2. FLOATING HTML, CSS & TERMINAL GLASS PANELS
    // =========================================================================
    const htmlTex = trackTex(
      createCodeCardTexture({
        filename: 'index.html',
        badge: 'HTML',
        accent: '#67E8F9',
        lines: [
          [
            { text: '<section ', color: '#93C5FD' },
            { text: 'id=', color: '#94A3B8' },
            { text: '"home"', color: '#E5C9A2' },
            { text: '>', color: '#93C5FD' },
          ],
          [
            { text: '  <h1>', color: '#93C5FD' },
            { text: 'Surenther S.', color: '#F8FAFC' },
            { text: '</h1>', color: '#93C5FD' },
          ],
          [
            { text: '  <p>', color: '#93C5FD' },
            { text: 'CSBS Student', color: '#E5C9A2' },
            { text: '</p>', color: '#93C5FD' },
          ],
          [{ text: '</section>', color: '#93C5FD' }],
        ],
      })
    );

    const htmlGeo = trackGeo(new THREE.PlaneGeometry(1.42, 0.76));
    const htmlMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: htmlTex || undefined,
        transparent: true,
      })
    );
    const htmlPanel = new THREE.Mesh(htmlGeo, htmlMat);
    htmlPanel.position.set(-1.35, 0.96, -0.35);
    htmlPanel.rotation.set(0.06, 0.32, -0.02);
    workspace.add(htmlPanel);

    const cssTex = trackTex(
      createCodeCardTexture({
        filename: 'style.css',
        badge: 'CSS',
        accent: '#E5C9A2',
        lines: [
          [{ text: '.portfolio {', color: '#67E8F9' }],
          [
            { text: '  display', color: '#93C5FD' },
            { text: ': ', color: '#94A3B8' },
            { text: 'grid', color: '#E5C9A2' },
            { text: ';', color: '#94A3B8' },
          ],
          [
            { text: '  theme', color: '#93C5FD' },
            { text: ': ', color: '#94A3B8' },
            { text: 'dark', color: '#E5C9A2' },
            { text: ';', color: '#94A3B8' },
          ],
          [{ text: '}', color: '#67E8F9' }],
        ],
      })
    );

    const cssGeo = trackGeo(new THREE.PlaneGeometry(1.36, 0.73));
    const cssMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: cssTex || undefined,
        transparent: true,
      })
    );
    const cssPanel = new THREE.Mesh(cssGeo, cssMat);
    cssPanel.position.set(1.48, -0.08, 0.62);
    cssPanel.rotation.set(-0.08, -0.38, 0.025);
    workspace.add(cssPanel);

    const termTex = trackTex(createTerminalTexture());
    const termGeo = trackGeo(new THREE.PlaneGeometry(1.38, 0.5));
    const termMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: termTex || undefined,
        transparent: true,
      })
    );
    const terminalPanel = new THREE.Mesh(termGeo, termMat);
    terminalPanel.position.set(-1.3, -0.68, 0.85);
    terminalPanel.rotation.set(-0.06, 0.28, -0.02);
    workspace.add(terminalPanel);

    // =========================================================================
    // 3. CONNECTED GLOWING NODES, ORBITAL RING & SOFT PARTICLES
    // =========================================================================
    const constGroup = new THREE.Group();
    workspace.add(constGroup);

    const nodeCoords = [
      [-1.95, 1.38, -0.95],
      [-0.85, 1.72, -1.2],
      [0.75, 1.68, -1.15],
      [1.92, 1.12, -0.85],
      [2.1, -0.45, -0.55],
      [-2.05, -0.3, -0.6],
      [-0.35, -1.15, -0.8],
      [1.15, -1.08, -0.7],
    ];

    const nodeGeo = trackGeo(new THREE.SphereGeometry(0.036, 12, 12));
    const nodeColors = [0x67e8f9, 0x93c5fd, 0xfff5e4];
    nodeCoords.forEach(([x, y, z], idx) => {
      const mat = trackMat(
        new THREE.MeshBasicMaterial({
          color: nodeColors[idx % nodeColors.length],
          transparent: true,
          opacity: 0.85,
        })
      );
      const sphere = new THREE.Mesh(nodeGeo, mat);
      sphere.position.set(x, y, z);
      constGroup.add(sphere);
    });

    const edges = [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [0, 5],
      [5, 6],
      [6, 7],
      [7, 4],
      [1, 5],
      [2, 4],
    ];
    const lineVerts = new Float32Array(edges.length * 6);
    edges.forEach(([a, b], idx) => {
      const i = idx * 6;
      lineVerts[i] = nodeCoords[a][0];
      lineVerts[i + 1] = nodeCoords[a][1];
      lineVerts[i + 2] = nodeCoords[a][2];
      lineVerts[i + 3] = nodeCoords[b][0];
      lineVerts[i + 4] = nodeCoords[b][1];
      lineVerts[i + 5] = nodeCoords[b][2];
    });
    const lineGeo = trackGeo(new THREE.BufferGeometry());
    lineGeo.setAttribute('position', new THREE.BufferAttribute(lineVerts, 3));
    const lineMat = trackMat(
      new THREE.LineBasicMaterial({
        color: 0x93c5fd,
        transparent: true,
        opacity: 0.16,
      })
    );
    constGroup.add(new THREE.LineSegments(lineGeo, lineMat));

    // Single subtle tilted orbital accent ring
    const ringGeo = trackGeo(new THREE.TorusGeometry(2.45, 0.006, 8, 128));
    const ringMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x67e8f9,
        transparent: true,
        opacity: 0.16,
      })
    );
    const orbitRing = new THREE.Mesh(ringGeo, ringMat);
    orbitRing.rotation.set(1.22, -0.35, 0.15);
    orbitRing.position.set(0, 0.15, -0.65);
    workspace.add(orbitRing);

    // Subtle grounded glow disc below laptop
    const glowTex = trackTex(
      createSoftGlowTexture('rgba(96,165,250,0.22)', 'rgba(103,232,249,0.08)')
    );
    const shadowGeo = trackGeo(new THREE.PlaneGeometry(3.5, 1.8));
    const shadowMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: glowTex || undefined,
        transparent: true,
        depthWrite: false,
        opacity: 0.72,
      })
    );
    const glowDisc = new THREE.Mesh(shadowGeo, shadowMat);
    glowDisc.rotation.x = -Math.PI / 2;
    glowDisc.position.set(0, -1.12, 0.1);
    workspace.add(glowDisc);

    // Ambient particle field (trimmed on small screens)
    const pCount = isSmallScreen ? 42 : 95;
    const pPos = new Float32Array(pCount * 3);
    const pCol = new Float32Array(pCount * 3);
    const palette = [
      new THREE.Color(0x93c5fd),
      new THREE.Color(0x67e8f9),
      new THREE.Color(0xfff5e4),
    ];

    for (let i = 0; i < pCount; i += 1) {
      const i3 = i * 3;
      const r = 2.0 + Math.random() * 3.4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pPos[i3] = r * Math.sin(phi) * Math.cos(theta) * 1.15;
      pPos[i3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.85;
      pPos[i3 + 2] = r * Math.cos(phi) - 1.1;

      const c = palette[Math.floor(Math.random() * palette.length)];
      pCol[i3] = c.r;
      pCol[i3 + 1] = c.g;
      pCol[i3 + 2] = c.b;
    }

    const pGeo = trackGeo(new THREE.BufferGeometry());
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));

    const dotTex = trackTex(
      createSoftGlowTexture('rgba(255,255,255,0.95)', 'rgba(147,197,253,0.3)')
    );
    const pMat = trackMat(
      new THREE.PointsMaterial({
        size: 0.075,
        map: dotTex || undefined,
        vertexColors: true,
        transparent: true,
        opacity: 0.58,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Responsive sizing
    const updateSize = () => {
      const w = container.clientWidth || 500;
      const h = container.clientHeight || 480;
      camera.aspect = w / Math.max(h, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);

      let s = 1.0;
      if (w < 380) s = 0.72;
      else if (w < 500) s = 0.82;
      else if (w < 600) s = 0.92;
      workspace.scale.setScalar(s);
    };
    updateSize();

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);

    // Mouse parallax & scroll tracking
    const targetPtr = { x: 0, y: 0 };
    const currentPtr = { x: 0, y: 0 };
    let scrollRatio = 0;

    const handlePointerMove = (e) => {
      targetPtr.x = (e.clientX / window.innerWidth) * 2 - 1;
      targetPtr.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    const handleScroll = () => {
      scrollRatio = Math.min(Math.max(window.scrollY / (window.innerHeight || 800), 0), 1.4);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    io.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (!isVisible) return;

      const t = clock.getElapsedTime();
      const motion = reducedMotion ? 0.12 : 1;

      currentPtr.x += (targetPtr.x - currentPtr.x) * 0.05;
      currentPtr.y += (targetPtr.y - currentPtr.y) * 0.05;

      // Subtle floating workstation & smooth scroll-reactive tilt
      const bob = Math.sin(t * 0.95 * motion) * 0.075 * motion;
      workspace.position.y = 0.04 + bob + scrollRatio * 0.36;
      workspace.rotation.y =
        -0.18 +
        Math.sin(t * 0.38 * motion) * 0.06 * motion +
        currentPtr.x * 0.24 +
        scrollRatio * 0.25;
      workspace.rotation.x =
        0.04 +
        currentPtr.y * -0.1 +
        scrollRatio * 0.08;

      // Independent calm float offsets for flanking code panels
      htmlPanel.position.y = 0.96 + Math.sin(t * 1.15 * motion + 0.6) * 0.055 * motion;
      cssPanel.position.y = -0.08 + Math.sin(t * 1.05 * motion + 2.1) * 0.05 * motion;
      terminalPanel.position.y = -0.68 + Math.sin(t * 1.25 * motion + 3.4) * 0.04 * motion;

      // Gentle orbital ring & constellation drift
      orbitRing.rotation.z = 0.15 + t * 0.08 * motion;
      constGroup.rotation.y = t * 0.04 * motion - currentPtr.x * 0.08;
      constGroup.rotation.x = currentPtr.y * 0.04;

      // Subtle ambient floor glow pulse
      glowDisc.scale.setScalar(1 - bob * 1.1);
      shadowMat.opacity = Math.max(0.28, 0.72 - scrollRatio * 0.45);

      particles.rotation.y = t * 0.02 * motion + currentPtr.x * 0.04;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envRT.dispose();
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
        className="relative flex h-full w-full items-center justify-center p-6"
      >
        <div className="glass-panel animate-float-subtle w-full max-w-sm rounded-2xl border-[#93C5FD]/25 p-5 font-mono text-xs text-[#DBEAFE] shadow-[0_24px_70px_rgba(0,0,0,0.7)]">
          <div className="mb-3 flex items-center gap-1.5 border-b border-white/10 pb-2.5 text-[10px] text-white/50">
            <span className="h-2 w-2 rounded-full bg-rose-400/70" />
            <span className="h-2 w-2 rounded-full bg-amber-300/70" />
            <span className="h-2 w-2 rounded-full bg-emerald-400/70" />
            <span className="ml-2">Main.java</span>
          </div>
          <p className="text-[#93C5FD]">
            public class <span className="text-[#67E8F9]">Main</span> &#123;
          </p>
          <p className="mt-1 pl-4 text-white/80">
            String focus = <span className="text-[#E5C9A2]">&quot;Java&quot;</span>;
          </p>
          <p className="mt-1 text-[#93C5FD]">&#125;</p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      aria-label="Interactive 3D software developer workspace with Java, HTML, CSS and terminal panels"
      className="relative h-full w-full [&>canvas]:block [&>canvas]:h-full [&>canvas]:w-full"
    />
  );
}
