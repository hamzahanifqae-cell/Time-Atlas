import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { latLonToVector3, vector3ToLatLon } from "../../lib/geo/sphere";
import { getSubsolarPoint } from "../../lib/time/solar";
import { getSublunarPoint } from "../../lib/time/lunar";
import { buildBoundarySegments } from "../../lib/globe/buildBoundarySegments";
import { findBoundaryAtPoint } from "../../lib/geo/pointInCountry";
import type { BoundaryCollection } from "../../lib/geo/load";
import { earthVertexShader, earthFragmentShader, atmosphereVertexShader, atmosphereFragmentShader, sunVertexShader, sunFragmentShader } from "../../lib/globe/shaders";
import { prefersReducedMotion } from "../../lib/globe/webgl";

const GLOBE_RADIUS = 1;
const MARKER_RADIUS = GLOBE_RADIUS * 1.004;
const BOUNDARY_RADIUS = GLOBE_RADIUS * 1.002;
const BASE_LINE_COLOR = new THREE.Color("#3a4a66");
const HIGHLIGHT_LINE_COLOR = new THREE.Color("#e8b35e");
// The Sun and Moon sit just off the globe, above the place where each is directly overhead.
// Real distances would put them far out of frame, so these are display distances only.
const SUN_DISTANCE = 1.5;
const MOON_DISTANCE = 1.32;

/** Soft radial glow drawn once to a canvas, used for the Sun sprite. */
function makeGlowTexture(stops: [number, string][]): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  for (const [offset, color] of stops) gradient.addColorStop(offset, color);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Seeded random numbers, so the generated Sun and Moon surfaces look the same on every load. */
function seededRandom(seed: number): () => number {
  let state = seed;
  return () => ((state = (state * 16807) % 2147483647) / 2147483647);
}

/**
 * Lunar surface generated on a canvas (no image download): a colour map with dark maria and
 * bright crater floors, and a matching height map whose bowls and raised rims give the
 * craters real relief under the sunlight.
 */
function makeMoonMaps(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const width = 1024;
  const height = 512;
  const color = document.createElement("canvas");
  const relief = document.createElement("canvas");
  color.width = relief.width = width;
  color.height = relief.height = height;
  const c = color.getContext("2d")!;
  const h = relief.getContext("2d")!;
  const random = seededRandom(7);

  c.fillStyle = "#b8b5ad";
  c.fillRect(0, 0, width, height);
  h.fillStyle = "rgb(128,128,128)";
  h.fillRect(0, 0, width, height);

  // Fine regolith grain.
  for (let i = 0; i < 9000; i++) {
    const shade = 150 + random() * 70;
    c.fillStyle = `rgba(${shade},${shade},${shade - 6},0.18)`;
    c.fillRect(random() * width, random() * height, 2, 2);
  }
  // Maria: large dark, flat basins.
  for (let i = 0; i < 18; i++) {
    const x = random() * width;
    const y = height * 0.2 + random() * height * 0.6;
    const r = 30 + random() * 90;
    const gradient = c.createRadialGradient(x, y, 0, x, y, r);
    gradient.addColorStop(0, "rgba(78,79,86,0.62)");
    gradient.addColorStop(0.7, "rgba(88,89,95,0.4)");
    gradient.addColorStop(1, "rgba(100,100,104,0)");
    c.fillStyle = gradient;
    c.beginPath();
    c.ellipse(x, y, r * (1.1 + random() * 0.6), r, random() * Math.PI, 0, Math.PI * 2);
    c.fill();
  }
  // Craters: a bowl in the height map with a raised rim, and a slightly brighter floor.
  for (let i = 0; i < 260; i++) {
    const x = random() * width;
    const y = random() * height;
    const r = random() < 0.08 ? 14 + random() * 26 : 2 + random() * 9;
    const bowl = h.createRadialGradient(x, y, 0, x, y, r * 1.35);
    bowl.addColorStop(0, "rgba(40,40,40,0.9)");
    bowl.addColorStop(0.62, "rgba(95,95,95,0.7)");
    bowl.addColorStop(0.76, "rgba(225,225,225,0.85)");
    bowl.addColorStop(1, "rgba(128,128,128,0)");
    h.fillStyle = bowl;
    h.beginPath();
    h.arc(x, y, r * 1.35, 0, Math.PI * 2);
    h.fill();
    const floor = c.createRadialGradient(x, y, 0, x, y, r * 1.2);
    floor.addColorStop(0, "rgba(205,202,194,0.35)");
    floor.addColorStop(0.75, "rgba(120,119,116,0.25)");
    floor.addColorStop(1, "rgba(120,119,116,0)");
    c.fillStyle = floor;
    c.beginPath();
    c.arc(x, y, r * 1.2, 0, Math.PI * 2);
    c.fill();
  }

  const map = new THREE.CanvasTexture(color);
  map.colorSpace = THREE.SRGBColorSpace;
  const bump = new THREE.CanvasTexture(relief);
  return { map, bump };
}

/** Solar surface: granulation and a few dark sunspots, read by the Sun shader. */
function makeSunSurface(): THREE.CanvasTexture {
  const width = 512;
  const height = 256;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  const random = seededRandom(23);
  ctx.fillStyle = "rgb(150,150,150)";
  ctx.fillRect(0, 0, width, height);
  for (let i = 0; i < 6000; i++) {
    const v = 100 + random() * 155;
    ctx.fillStyle = `rgba(${v},${v},${v},0.5)`;
    ctx.beginPath();
    ctx.arc(random() * width, random() * height, 1 + random() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 7; i++) {
    const x = random() * width;
    const y = height * 0.3 + random() * height * 0.4;
    const r = 3 + random() * 7;
    const spot = ctx.createRadialGradient(x, y, 0, x, y, r * 2);
    spot.addColorStop(0, "rgba(10,10,10,1)");
    spot.addColorStop(0.45, "rgba(60,60,60,0.9)");
    spot.addColorStop(1, "rgba(150,150,150,0)");
    ctx.fillStyle = spot;
    ctx.beginPath();
    ctx.arc(x, y, r * 2, 0, Math.PI * 2);
    ctx.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  return texture;
}

export interface GlobeMarker {
  lat: number;
  lon: number;
  label?: string;
}

interface GlobeCanvasProps {
  boundaries: BoundaryCollection;
  marker: GlobeMarker | null;
  selectedCountryCode: string | null;
  referenceInstant: number;
  autoRotate: boolean;
  flyToSignal: number;
  onSelectCountry: (feature: { code: string | null; name: string } | null) => void;
  onContextLost: () => void;
}

interface FlyTo {
  from: THREE.Vector3;
  to: THREE.Vector3;
  startTime: number;
  duration: number;
}

interface GlobeSceneState {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  controls: OrbitControls;
  earthMaterial: THREE.ShaderMaterial;
  atmosphereMaterial: THREE.ShaderMaterial;
  sun: THREE.Group;
  moonMesh: THREE.Mesh;
  sunLight: THREE.DirectionalLight;
  markerMesh: THREE.Mesh;
  boundaryGeometry: THREE.BufferGeometry;
  colorAttribute: THREE.BufferAttribute;
  rangesByCode: Map<string, { start: number; count: number }>;
  highlightedCode: string | null;
  needsRender: boolean;
  flyTo: FlyTo | null;
  hovered: boolean;
  autoRotateEnabled: boolean;
}

export default function GlobeCanvas({
  boundaries,
  marker,
  selectedCountryCode,
  referenceInstant,
  autoRotate,
  flyToSignal,
  onSelectCountry,
  onContextLost,
}: GlobeCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const markerRef = useRef(marker);
  markerRef.current = marker;

  // Mutable three.js state that doesn't need to trigger React re-renders.
  const stateRef = useRef<GlobeSceneState | null>(null);

  // Click handling lives inside a one-time effect (see below) so it can't rebind on every
  // render; this ref lets it always call the *current* callback instead of a stale closure.
  const onSelectCountryRef = useRef(onSelectCountry);
  onSelectCountryRef.current = onSelectCountry;

  // One-time scene setup.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = prefersReducedMotion();
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    // Default framing: a 3/4 view roughly centered on the Atlantic, rather than a flat
    // straight-on equatorial view.
    const initialPos = latLonToVector3(15, -30, 3.15);
    camera.position.set(initialPos.x, initialPos.y, initialPos.z);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      onContextLost();
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      onContextLost();
    };
    renderer.domElement.addEventListener("webglcontextlost", handleContextLost);

    let textureFailed = false;
    function handleTextureError() {
      // A missing/failed texture would otherwise render as a flat black sphere with no
      // explanation; fall back to the 2D map instead, same as a lost WebGL context.
      if (textureFailed) return;
      textureFailed = true;
      onContextLost();
    }
    const textureLoader = new THREE.TextureLoader();
    const dayMap = textureLoader.load(
      "/textures/earth-day.jpg",
      () => {
        if (stateRef.current) stateRef.current.needsRender = true;
      },
      undefined,
      handleTextureError,
    );
    const nightMap = textureLoader.load(
      "/textures/earth-night.jpg",
      () => {
        if (stateRef.current) stateRef.current.needsRender = true;
      },
      undefined,
      handleTextureError,
    );
    dayMap.colorSpace = THREE.SRGBColorSpace;
    nightMap.colorSpace = THREE.SRGBColorSpace;
    dayMap.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const earthGeometry = new THREE.SphereGeometry(GLOBE_RADIUS, 64, 64);
    const earthMaterial = new THREE.ShaderMaterial({
      uniforms: {
        dayMap: { value: dayMap },
        nightMap: { value: nightMap },
        sunDirection: { value: new THREE.Vector3(1, 0, 0) },
      },
      vertexShader: earthVertexShader,
      fragmentShader: earthFragmentShader,
    });
    const earthMesh = new THREE.Mesh(earthGeometry, earthMaterial);
    scene.add(earthMesh);

    // Atmosphere: a glow shell that is bright where the sun lights the air.
    const atmosphereGeometry = new THREE.SphereGeometry(GLOBE_RADIUS * 1.09, 64, 64);
    const atmosphereMaterial = new THREE.ShaderMaterial({
      uniforms: { sunDirection: earthMaterial.uniforms.sunDirection },
      vertexShader: atmosphereVertexShader,
      fragmentShader: atmosphereFragmentShader,
      side: THREE.BackSide,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    scene.add(new THREE.Mesh(atmosphereGeometry, atmosphereMaterial));

    // Distant stars, so the globe reads as an object in space.
    const starCount = 900;
    const starPositions = new Float32Array(starCount * 3);
    let starSeed = 11;
    const starRandom = () => ((starSeed = (starSeed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < starCount; i++) {
      const u = starRandom() * 2 - 1;
      const a = starRandom() * Math.PI * 2;
      const r = 30 + starRandom() * 20;
      const ring = Math.sqrt(1 - u * u);
      starPositions.set([r * ring * Math.cos(a), r * u, r * ring * Math.sin(a)], i * 3);
    }
    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    const starMaterial = new THREE.PointsMaterial({ color: 0xcfdcf0, size: 1.3, sizeAttenuation: false, transparent: true, opacity: 0.55, depthWrite: false });
    scene.add(new THREE.Points(starGeometry, starMaterial));

    // The Sun: a bright core inside a wide warm glow. The globe hides it when it is behind.
    const sunGlowTexture = makeGlowTexture([
      [0, "rgba(255,247,225,1)"],
      [0.12, "rgba(255,226,160,0.95)"],
      [0.3, "rgba(255,170,70,0.35)"],
      [0.6, "rgba(255,140,40,0.08)"],
      [1, "rgba(255,120,30,0)"],
    ]);
    const sunGlowMaterial = new THREE.SpriteMaterial({ map: sunGlowTexture, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
    const sunGlow = new THREE.Sprite(sunGlowMaterial);
    sunGlow.scale.setScalar(0.95);
    const sunCoronaTexture = makeGlowTexture([
      [0, "rgba(255,240,205,0.9)"],
      [0.35, "rgba(255,200,120,0.45)"],
      [0.7, "rgba(255,160,70,0.08)"],
      [1, "rgba(255,140,50,0)"],
    ]);
    const sunCoronaMaterial = new THREE.SpriteMaterial({ map: sunCoronaTexture, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
    const sunCorona = new THREE.Sprite(sunCoronaMaterial);
    sunCorona.scale.setScalar(0.26);
    // The Sun itself: a lit sphere with a bright centre that darkens and reddens toward its
    // edge (limb darkening), with granulation and sunspots on the surface.
    const sunSurface = makeSunSurface();
    const sunCoreGeometry = new THREE.SphereGeometry(0.075, 64, 64);
    const sunCoreMaterial = new THREE.ShaderMaterial({
      uniforms: { surface: { value: sunSurface } },
      vertexShader: sunVertexShader,
      fragmentShader: sunFragmentShader,
    });
    const sunCore = new THREE.Mesh(sunCoreGeometry, sunCoreMaterial);
    const sun = new THREE.Group();
    sun.add(sunGlow, sunCore, sunCorona);
    scene.add(sun);

    // The Moon, lit by the same sun, so its phase is correct for the date.
    const moonMaps = makeMoonMaps();
    const moonGeometry = new THREE.SphereGeometry(0.1, 96, 96);
    const moonMaterial = new THREE.MeshStandardMaterial({
      map: moonMaps.map,
      bumpMap: moonMaps.bump,
      bumpScale: 2.5,
      roughness: 1,
      metalness: 0,
    });
    const moonMesh = new THREE.Mesh(moonGeometry, moonMaterial);
    scene.add(moonMesh);
    const sunLight = new THREE.DirectionalLight(0xffffff, 2.6);
    scene.add(sunLight);

    // Country boundary lines (one draw call for all countries; highlight is a recolor).
    const { positions, rangesByCode } = buildBoundarySegments(boundaries, BOUNDARY_RADIUS);
    const boundaryGeometry = new THREE.BufferGeometry();
    boundaryGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const colors = new Float32Array(positions.length);
    for (let i = 0; i < colors.length; i += 3) {
      colors[i] = BASE_LINE_COLOR.r;
      colors[i + 1] = BASE_LINE_COLOR.g;
      colors[i + 2] = BASE_LINE_COLOR.b;
    }
    const colorAttribute = new THREE.BufferAttribute(colors, 3);
    boundaryGeometry.setAttribute("color", colorAttribute);
    const boundaryMaterial = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.75 });
    const boundaryLines = new THREE.LineSegments(boundaryGeometry, boundaryMaterial);
    scene.add(boundaryLines);

    // Selected-city marker.
    const markerGeometry = new THREE.SphereGeometry(0.012, 16, 16);
    const markerMaterial = new THREE.MeshBasicMaterial({ color: new THREE.Color("#e8b35e") });
    const markerMesh = new THREE.Mesh(markerGeometry, markerMaterial);
    markerMesh.visible = false;
    scene.add(markerMesh);
    const ringGeometry = new THREE.RingGeometry(0.016, 0.02, 32);
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#e8b35e"),
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.8,
    });
    const markerRing = new THREE.Mesh(ringGeometry, ringMaterial);
    markerMesh.add(markerRing);

    // Faint bluish earthshine, so the shadowed side of the Moon keeps its shape.
    scene.add(new THREE.AmbientLight(0x9fb4d8, 0.14));

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.minDistance = 2.1;
    controls.maxDistance = 4.5;
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.autoRotate = autoRotate && !reducedMotion;
    controls.autoRotateSpeed = 0.28;
    controls.rotateSpeed = 0.55;

    const st: GlobeSceneState = {
      renderer,
      scene,
      camera,
      controls,
      earthMaterial,
      atmosphereMaterial,
      sun,
      moonMesh,
      sunLight,
      markerMesh,
      boundaryGeometry,
      colorAttribute,
      rangesByCode,
      highlightedCode: null,
      needsRender: true,
      flyTo: null,
      hovered: false,
      autoRotateEnabled: autoRotate,
    };
    stateRef.current = st;
    const pauseOnHover = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      st.hovered = true;
      st.controls.autoRotate = false;
      // Stop a fly-to animation too, so hovering gives a stable view.
      st.flyTo = null;
      st.needsRender = true;
      container.dataset.hoverPaused = 'true';
    };
    const resumeAfterHover = () => {
      st.hovered = false;
      st.controls.autoRotate = st.autoRotateEnabled && !prefersReducedMotion();
      st.needsRender = true;
      delete container.dataset.hoverPaused;
    };
    container.addEventListener('pointerenter', pauseOnHover);
    container.addEventListener('pointerleave', resumeAfterHover);


    controls.addEventListener("change", () => {
      if (stateRef.current) stateRef.current.needsRender = true;
    });

    function resize() {
      if (!container) return;
      const width = container.clientWidth;
      const height = container.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      if (stateRef.current) stateRef.current.needsRender = true;
    }
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    // Click-to-select-country (distinguishing a click from a drag).
    let pointerDownPos: { x: number; y: number } | null = null;
    function handlePointerDown(e: PointerEvent) {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    }
    function handlePointerUp(e: PointerEvent) {
      if (!pointerDownPos) return;
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      pointerDownPos = null;
      if (Math.hypot(dx, dy) > 6) return; // was a drag, not a click

      const rect = renderer.domElement.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1,
      );
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObject(earthMesh);
      if (hits.length === 0) return;
      const point = hits[0].point;
      const { lat, lon } = vector3ToLatLon({ x: point.x, y: point.y, z: point.z }, GLOBE_RADIUS);
      const feature = findBoundaryAtPoint(boundaries, lon, lat);
      onSelectCountryRef.current(
        feature ? { code: feature.properties.code, name: feature.properties.name } : null,
      );
    }
    renderer.domElement.addEventListener("pointerdown", handlePointerDown);
    renderer.domElement.addEventListener("pointerup", handlePointerUp);

    let rafId: number;
    function animate() {
      rafId = requestAnimationFrame(animate);
      if (document.hidden) return;
      const s = stateRef.current;
      if (!s) return;

      let shouldRender = s.needsRender || s.controls.autoRotate;

      if (s.flyTo) {
        const elapsed = performance.now() - s.flyTo.startTime;
        const t = Math.min(1, elapsed / s.flyTo.duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const pos = new THREE.Vector3().lerpVectors(s.flyTo.from, s.flyTo.to, eased);
        pos.normalize().multiplyScalar(s.camera.position.length());
        s.camera.position.copy(pos);
        s.camera.lookAt(0, 0, 0);
        shouldRender = true;
        if (t >= 1) s.flyTo = null;
      }

      s.controls.update();
      if (shouldRender) {
        s.renderer.render(s.scene, s.camera);
        const label = labelRef.current;
        const selectedMarker = markerRef.current;
        if (label && selectedMarker && s.markerMesh.visible) {
          const position = s.markerMesh.position.clone();
          const facing = position.dot(s.camera.position.clone().sub(position)) > 0;
          const projected = position.clone().project(s.camera);
          const visible = facing && projected.z >= -1 && projected.z <= 1 && Math.abs(projected.x) <= 1 && Math.abs(projected.y) <= 1;
          label.style.visibility = visible ? 'visible' : 'hidden';
          if (visible) {
            const width = container!.clientWidth;
            const height = container!.clientHeight;
            const x = Math.max(10, Math.min(width - label.offsetWidth - 10, (projected.x + 1) * width / 2 + 13));
            const y = Math.max(15, Math.min(height - label.offsetHeight - 15, (1 - projected.y) * height / 2 - label.offsetHeight / 2));
            label.style.transform = `translate(${x}px, ${y}px)`;
          }
        } else if (label) label.style.visibility = 'hidden';
        s.needsRender = false;
      }
    }
    animate();

    const handleVisibility = () => {
      if (!document.hidden && stateRef.current) stateRef.current.needsRender = true;
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", handleVisibility);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener("pointerdown", handlePointerDown);
      renderer.domElement.removeEventListener("pointerup", handlePointerUp);
      renderer.domElement.removeEventListener("webglcontextlost", handleContextLost);
      container.removeEventListener('pointerenter', pauseOnHover);
      container.removeEventListener('pointerleave', resumeAfterHover);
      controls.dispose();
      earthGeometry.dispose();
      earthMaterial.dispose();
      dayMap.dispose();
      nightMap.dispose();
      atmosphereGeometry.dispose();
      atmosphereMaterial.dispose();
      starGeometry.dispose();
      starMaterial.dispose();
      sunGlowTexture.dispose();
      sunGlowMaterial.dispose();
      sunCoronaTexture.dispose();
      sunCoronaMaterial.dispose();
      sunSurface.dispose();
      sunCoreGeometry.dispose();
      sunCoreMaterial.dispose();
      moonMaps.map.dispose();
      moonMaps.bump.dispose();
      moonGeometry.dispose();
      moonMaterial.dispose();
      boundaryGeometry.dispose();
      boundaryMaterial.dispose();
      markerGeometry.dispose();
      markerMaterial.dispose();
      ringGeometry.dispose();
      ringMaterial.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
      stateRef.current = null;
    };
    // Intentionally run once: subsequent prop changes are applied imperatively below so we
    // never tear down and rebuild the WebGL context on every selection/time change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boundaries]);

  // Sun and Moon positions (day/night lighting, moon phase), updated whenever the shared
  // reference instant changes, so Time explorer moves them too.
  useEffect(() => {
    const s = stateRef.current;
    if (!s) return;
    const sun = getSubsolarPoint(referenceInstant);
    const dir = latLonToVector3(sun.lat, sun.lon, 1);
    (s.earthMaterial.uniforms.sunDirection.value as THREE.Vector3).set(dir.x, dir.y, dir.z);
    s.sun.position.set(dir.x * SUN_DISTANCE, dir.y * SUN_DISTANCE, dir.z * SUN_DISTANCE);
    s.sunLight.position.set(dir.x * 20, dir.y * 20, dir.z * 20);
    const moon = getSublunarPoint(referenceInstant);
    const moonPos = latLonToVector3(moon.lat, moon.lon, MOON_DISTANCE);
    s.moonMesh.position.set(moonPos.x, moonPos.y, moonPos.z);
    s.needsRender = true;
  }, [referenceInstant]);

  // Marker position.
  useEffect(() => {
    const s = stateRef.current;
    if (!s) return;
    if (marker) {
      const pos = latLonToVector3(marker.lat, marker.lon, MARKER_RADIUS);
      s.markerMesh.position.set(pos.x, pos.y, pos.z);
      s.markerMesh.lookAt(0, 0, 0);
      s.markerMesh.visible = true;
    } else {
      s.markerMesh.visible = false;
    }
    s.needsRender = true;
  }, [marker?.lat, marker?.lon, marker?.label]);

  // Country highlight.
  useEffect(() => {
    const s = stateRef.current;
    if (!s) return;
    const colors = s.colorAttribute.array as Float32Array;
    const ranges = s.rangesByCode;

    function paintRange(code: string | null, color: THREE.Color) {
      if (!code) return;
      const range = ranges.get(code);
      if (!range) return;
      const startFloat = range.start * 2 * 3;
      const endFloat = (range.start + range.count) * 2 * 3;
      for (let i = startFloat; i < endFloat; i += 3) {
        colors[i] = color.r;
        colors[i + 1] = color.g;
        colors[i + 2] = color.b;
      }
    }

    if (s.highlightedCode) paintRange(s.highlightedCode, BASE_LINE_COLOR);
    paintRange(selectedCountryCode, HIGHLIGHT_LINE_COLOR);
    s.highlightedCode = selectedCountryCode;
    s.colorAttribute.needsUpdate = true;
    s.needsRender = true;
  }, [selectedCountryCode]);

  // Auto-rotate toggle.
  useEffect(() => {
    const s = stateRef.current;
    if (!s) return;
    s.autoRotateEnabled = autoRotate;
    s.controls.autoRotate = autoRotate && !s.hovered && !prefersReducedMotion();
    s.needsRender = true;
  }, [autoRotate]);

  // Fly-to-selection animation.
  useEffect(() => {
    const s = stateRef.current;
    if (!s || !marker || flyToSignal === 0) return;
    const targetDir = latLonToVector3(marker.lat, marker.lon, 1);
    const to = new THREE.Vector3(targetDir.x, targetDir.y, targetDir.z);
    if (prefersReducedMotion()) {
      to.multiplyScalar(s.camera.position.length());
      s.camera.position.copy(to);
      s.camera.lookAt(0, 0, 0);
      s.needsRender = true;
      return;
    }
    s.flyTo = { from: s.camera.position.clone().normalize(), to, startTime: performance.now(), duration: 900 };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flyToSignal]);

  return <div ref={containerRef} className="globe-interaction relative h-full w-full">
    <div ref={labelRef} className="globe-marker-label" style={{ visibility: 'hidden' }}>{marker?.label}</div>
  </div>;
}
