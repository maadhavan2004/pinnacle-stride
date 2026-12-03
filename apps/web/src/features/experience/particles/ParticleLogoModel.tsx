'use client';

import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { GPUComputationRenderer } from 'three/examples/jsm/misc/GPUComputationRenderer.js';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { MeshSurfaceSampler } from 'three/examples/jsm/math/MeshSurfaceSampler.js';
import { getRuntimeTheme } from '../../process-3d/theme';
import { ShockwaveState, ExperienceTelemetry } from '../ExperienceContext';

/**
 * Closed vector silhouettes mirroring PinnacleStride's exact Logo.tsx mark:
 * 1) Outer Triangle Peak Ribbon
 * 2) Inner Ascending Stride Ray Ribbon
 * 3) Summit Waypoint Dot
 */
const LOGO_SVG = `
<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
  <path d="M12 2.5 L21.5 19.5 L2.5 19.5 Z M12 5.4 L5.2 17.6 L18.8 17.6 Z" />
  <path d="M7.1 19.1 L11.4 10.7 C11.7 10.1 12.4 10.1 12.7 10.7 L14.5 14.0 L16.8 9.2 L18.2 9.8 L15.2 16.0 C14.9 16.6 14.2 16.6 13.9 16.0 L12.0 12.6 L8.5 19.7 Z" />
  <path d="M17.5 7.4 A 1.6 1.6 0 1 1 17.49 7.4 Z" />
</svg>
`;

const POSITION_FRAGMENT_SHADER = /* glsl */ `
  uniform float uDelta;
  void main() {
    vec2 uv = gl_FragCoord.xy / resolution.xy;
    vec4 pos = texture2D(texturePosition, uv);
    vec4 vel = texture2D(textureVelocity, uv);
    gl_FragColor = vec4(pos.xyz + vel.xyz * uDelta, 1.0);
  }
`;

const VELOCITY_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uHomeTex;
  uniform float uTime;
  uniform float uDelta;
  uniform float uSpring;
  uniform float uCutRadius;
  uniform float uCutPush;
  uniform float uCutActive;
  uniform vec3 uCursor;
  uniform vec3 uCursorPrev;
  uniform float uCursorSpeed;
  uniform float uDisintegrate;
  uniform float uScrollDir;
  uniform vec3 uShockwaveOrigin;
  uniform float uShockwaveStrength;

  vec3 hash33(vec3 p) {
    p = vec3(
      dot(p, vec3(127.1, 311.7, 74.7)),
      dot(p, vec3(269.5, 183.3, 246.1)),
      dot(p, vec3(113.5, 271.9, 124.6))
    );
    return fract(sin(p) * 43758.5453123) * 2.0 - 1.0;
  }

  vec3 curl(vec3 p) {
    return hash33(floor(p * 2.8) * 0.35) * 0.42 +
           vec3(
             sin(p.y * 2.3 + uTime * 1.15),
             cos(p.z * 2.1 - uTime * 0.95),
             sin(p.x * 2.7 + uTime * 1.35)
           ) * 0.58;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / resolution.xy;
    vec3 p = texture2D(texturePosition, uv).xyz;
    vec4 velSample = texture2D(textureVelocity, uv);
    vec3 v = velSample.xyz;
    float heat = velSample.w;
    vec3 home = texture2D(uHomeTex, uv).xyz;

    // 1. Line-segment mouse slice & parting blade through the full extruded depth
    float sliceHit = 0.0;
    if (uCutActive > 0.5) {
      vec2 seg = uCursor.xy - uCursorPrev.xy;
      float segLen2 = dot(seg, seg);
      float tSeg = segLen2 > 0.00001
        ? clamp(dot(p.xy - uCursorPrev.xy, seg) / segLen2, 0.0, 1.0)
        : 0.0;
      vec2 closestXY = uCursorPrev.xy + seg * tSeg;
      vec2 diffXY = p.xy - closestXY;
      // Cylindrical/capsule distance cuts cleanly front-to-back across extrusion thickness
      float distXY = sqrt(dot(diffXY, diffXY) + 0.08 * p.z * p.z);
      sliceHit = smoothstep(uCutRadius, 0.0, distXY);

      if (sliceHit > 0.001) {
        vec2 pushXY;
        if (segLen2 > 0.00008) {
          // Knife slice: part particles sharply perpendicular to cursor swipe + wake drag
          vec2 segDir = normalize(seg);
          vec2 perp = vec2(-segDir.y, segDir.x);
          float side = dot(diffXY, perp);
          float s = abs(side) > 0.001 ? sign(side) : sign(sin(home.x * 43.1 + home.y * 29.7) + 0.001);
          pushXY = perp * s * 1.45 + segDir * 0.42;
        } else {
          // Hover disperse: swirl radially around resting pointer
          pushXY = normalize(diffXY + curl(p * 2.2).xy * 0.35 + vec2(0.0001));
        }
        vec3 cutImpulse = vec3(
          pushXY,
          sin(distXY * 5.0 + home.x * 7.0) * 0.65
        ) + curl(p * 1.9 + uTime * 0.4) * 0.4;

        v += normalize(cutImpulse + vec3(0.0001)) * sliceHit * uCutPush * (0.7 + min(uCursorSpeed, 4.5)) * uDelta * 18.0;
      }
    }

    // Store cut/scroll excitation heat in .w so severed wakes stay cleanly parted before healing
    heat = max(0.0, heat - uDelta * 0.62);
    heat = max(heat, sliceHit * (0.72 + min(uCursorSpeed * 0.12, 0.28)));
    heat = max(heat, uDisintegrate * 0.85);
    heat = clamp(heat, 0.0, 1.0);

    // 2. Scroll-driven disintegration <-> reintegration vortex (reverses cleanly on scroll up vs down)
    if (uDisintegrate > 0.005) {
      vec3 noiseVec = curl(home * 1.45 + vec3(0.0, uScrollDir * uTime * 0.6, uTime * 0.25));
      vec3 radialDir = normalize(home + noiseVec * 0.95 + vec3(0.0, 0.0, 0.22));
      vec3 swirlDir = vec3(-p.y * 0.65, p.x * 0.65, noiseVec.z) * uScrollDir;
      vec3 streamDir = vec3(noiseVec.x * 0.4, uScrollDir * 1.15, -0.35);

      v += (radialDir * 7.8 + swirlDir * 4.2 + streamDir * 3.4) * uDisintegrate * uDelta;
    } else {
      // Subtle organic edge shimmer so the sculpture breathes softly at rest
      vec3 shimmer = curl(home * 2.1 + uTime * 0.45);
      v += shimmer * 0.16 * uDelta;
    }

    // 3. Click-origin shockwave on route transition
    if (uShockwaveStrength > 0.001) {
      float sDist = distance(p, uShockwaveOrigin);
      float sMask = smoothstep(uCutRadius * 3.2, 0.0, sDist);
      vec3 sDir = normalize(p - uShockwaveOrigin + vec3(0.0, 0.0, 0.45));
      v += sDir * sMask * uShockwaveStrength * uDelta * 30.0;
    }

    // 4. Elastic spring pulls particles back to form the logo whenever heat & disintegration clear
    float springScale = mix(1.0, 0.06, clamp(uDisintegrate * 1.15 + sliceHit * 0.9, 0.0, 1.0));
    springScale *= mix(1.0, 0.28, heat);
    v += (home - p) * (uSpring * springScale) * uDelta;

    // 5. Frame-rate independent viscous damping (consistent across 60Hz, 120Hz, 144Hz displays)
    float damping = mix(0.905, 0.955, clamp(uDisintegrate + sliceHit * 0.5, 0.0, 1.0));
    v *= pow(damping, clamp(uDelta * 60.0, 0.25, 2.5));

    gl_FragColor = vec4(v, heat);
  }
`;

const POINTS_VERTEX_SHADER = /* glsl */ `
  uniform sampler2D uPositionTex;
  uniform sampler2D uVelocityTex;
  uniform float uPointSize;
  uniform float uPixelRatio;
  uniform float uMaxPointSize;
  uniform float uStaticMode;
  attribute vec2 reference;
  varying float vEnergy;

  void main() {
    vec3 worldPos = position;
    float energy = 0.0;

    if (uStaticMode < 0.5) {
      worldPos = texture2D(uPositionTex, reference).xyz;
      vec4 velSample = texture2D(uVelocityTex, reference);
      float speed = length(velSample.xyz);
      float heat = velSample.w;
      energy = clamp(max(speed * 0.34, heat * 0.9), 0.0, 1.0);
    }

    vEnergy = energy;
    vec4 mvPosition = modelViewMatrix * vec4(worldPos, 1.0);
    float sizeBoost = 1.0 + energy * 0.55;
    float rawSize = uPointSize * sizeBoost * (8.5 / max(-mvPosition.z, 1.0)) * uPixelRatio;
    gl_PointSize = clamp(rawSize, 1.5 * uPixelRatio, min(uMaxPointSize, 6.8 * uPixelRatio));
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const POINTS_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColorRest;
  uniform vec3 uColorAmbientRest;
  uniform vec3 uColorActive;
  uniform vec3 uColorHot;
  uniform float uHeroWeight;
  uniform float uOpacity;
  varying float vEnergy;

  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float r2 = dot(c, c);
    if (r2 > 0.25) discard;

    float alpha = 1.0 - smoothstep(0.11, 0.25, r2);
    vec3 restCol = mix(uColorAmbientRest, uColorRest, uHeroWeight);
    vec3 col = mix(restCol, uColorActive, smoothstep(0.0, 0.55, vEnergy));
    col = mix(col, uColorHot, smoothstep(0.55, 1.0, vEnergy));

    float finalAlpha = alpha * mix(uOpacity * 0.78, min(1.0, uOpacity + 0.56), vEnergy);
    gl_FragColor = vec4(col, finalAlpha);
  }
`;

interface ParticleLogoModelProps {
  pathname: string;
  progressRef: React.MutableRefObject<number>;
  isMobile: boolean;
  downgradeTier: number;
  reducedMotion: boolean;
  shockwaveRef: React.MutableRefObject<ShockwaveState>;
  telemetryRef?: React.MutableRefObject<ExperienceTelemetry>;
}

export const ParticleLogoModel: React.FC<ParticleLogoModelProps> = ({
  pathname,
  progressRef,
  isMobile,
  downgradeTier,
  reducedMotion,
  shockwaveRef,
  telemetryRef,
}) => {
  const { gl, camera, size } = useThree();
  const pointsRef = useRef<THREE.Points>(null);

  const texSize = useMemo(() => {
    // Keep texSize stable per device class so PerformanceMonitor never tears down and rebuilds live GPU FBOs mid-flight
    return isMobile ? 256 : 320; // 65,536 mobile / 102,400 desktop particles
  }, [isMobile]);

  const count = texSize * texSize;
  const theme = useMemo(() => getRuntimeTheme(), []);

  // Sample extruded SVG logo geometry points evenly with MeshSurfaceSampler
  const sampledHomePositions = useMemo(() => {
    const loader = new SVGLoader();
    const parsed = loader.parse(LOGO_SVG);

    const samplers: MeshSurfaceSampler[] = [];
    const weights: number[] = [];
    const extrudeGeos: THREE.BufferGeometry[] = [];
    const dummyMat = new THREE.MeshBasicMaterial();

    parsed.paths.forEach((svgPath) => {
      const shapes = SVGLoader.createShapes(svgPath);
      shapes.forEach((shape) => {
        const geo = new THREE.ExtrudeGeometry(shape, {
          depth: 2.2,
          bevelEnabled: true,
          bevelThickness: 0.35,
          bevelSize: 0.22,
          bevelSegments: 2,
          curveSegments: 16,
        });
        geo.translate(-12, -12, -1.1);
        geo.scale(0.21, -0.21, 0.21);
        extrudeGeos.push(geo);

        const mesh = new THREE.Mesh(geo, dummyMat);
        samplers.push(new MeshSurfaceSampler(mesh).build());
        const triCount = geo.index ? geo.index.count / 3 : geo.attributes.position.count / 3;
        weights.push(Math.max(1, triCount));
      });
    });

    const totalWeight = weights.reduce((a, b) => a + b, 0) || 1;
    const homeArray = new Float32Array(count * 4);
    const pt = new THREE.Vector3();

    let offset = 0;
    for (let sIdx = 0; sIdx < samplers.length; sIdx++) {
      const sampler = samplers[sIdx]!;
      const quota =
        sIdx === samplers.length - 1
          ? count - offset
          : Math.round((weights[sIdx]! / totalWeight) * count);

      for (let i = 0; i < quota && offset < count; i++) {
        sampler.sample(pt);
        const j = offset * 4;
        homeArray[j] = pt.x;
        homeArray[j + 1] = pt.y;
        homeArray[j + 2] = pt.z;
        homeArray[j + 3] = 1.0;
        offset++;
      }
    }

    extrudeGeos.forEach((g) => g.dispose());
    dummyMat.dispose();
    return homeArray;
  }, [count]);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const references = new Float32Array(count * 2);

    // Deterministic index permutation so adaptive drawRange trims particles uniformly across all SVG silhouettes
    const indices = new Uint32Array(count);
    for (let i = 0; i < count; i++) indices[i] = i;
    let seed = 0x9e3779b9;
    for (let i = count - 1; i > 0; i--) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const j = seed % (i + 1);
      const tmp = indices[i]!;
      indices[i] = indices[j]!;
      indices[j] = tmp;
    }

    for (let outIdx = 0; outIdx < count; outIdx++) {
      const srcIdx = indices[outIdx]!;
      positions[outIdx * 3] = sampledHomePositions[srcIdx * 4]!;
      positions[outIdx * 3 + 1] = sampledHomePositions[srcIdx * 4 + 1]!;
      positions[outIdx * 3 + 2] = sampledHomePositions[srcIdx * 4 + 2]!;

      const x = (srcIdx % texSize) / texSize;
      const y = Math.floor(srcIdx / texSize) / texSize;
      references[outIdx * 2] = x;
      references[outIdx * 2 + 1] = y;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('reference', new THREE.BufferAttribute(references, 2));
    return geo;
  }, [count, texSize, sampledHomePositions]);

  // Adaptive draw count driven by PerformanceMonitor qualityTier without tearing down FBOs
  useEffect(() => {
    const ratio = downgradeTier >= 2 ? 0.56 : downgradeTier === 1 ? 0.75 : 1.0;
    const activeCount = Math.max(Math.floor(count * 0.56), Math.floor(count * ratio));
    geometry.setDrawRange(0, activeCount);
    if (telemetryRef) {
      telemetryRef.current.particleCount = activeCount;
    }
  }, [geometry, count, downgradeTier, telemetryRef]);

  // Setup GPGPU Simulation with strict FBO completeness verification and FloatType -> HalfFloatType fallback.
  // Direct user interactions (mouse cut & scroll disintegrate) run even when OS reduced-motion disables idle auto-sway.
  const gpgpu = useMemo(() => {
    const initSimulation = (dataType: THREE.TextureDataType) => {
      let gpuCompute: GPUComputationRenderer | null = null;
      let homeTex: THREE.DataTexture | null = null;
      try {
        gpuCompute = new GPUComputationRenderer(texSize, texSize, gl);
        gpuCompute.setDataType(dataType);

        const dtPos = gpuCompute.createTexture();
        const dtVel = gpuCompute.createTexture();
        homeTex = new THREE.DataTexture(
          sampledHomePositions,
          texSize,
          texSize,
          THREE.RGBAFormat,
          THREE.FloatType
        );
        homeTex.needsUpdate = true;

        // Seed slightly dispersed starting positions so the logo visibly coalesces on entry
        if (dtPos.image.data) {
          const dst = dtPos.image.data;
          for (let i = 0; i < count; i++) {
            const j = i * 4;
            const seed = Math.sin(i * 12.9898) * 43758.5453;
            const r = (seed - Math.floor(seed)) * 2.0 - 1.0;
            dst[j] = sampledHomePositions[j]! * 1.45 + r * 0.55;
            dst[j + 1] = sampledHomePositions[j + 1]! * 1.45 + Math.cos(i) * 0.45;
            dst[j + 2] = sampledHomePositions[j + 2]! + Math.sin(i * 0.7) * 0.8;
            dst[j + 3] = 1.0;
          }
        }
        if (dtVel.image.data) dtVel.image.data.fill(0);

        const posVar = gpuCompute.addVariable('texturePosition', POSITION_FRAGMENT_SHADER, dtPos);
        const velVar = gpuCompute.addVariable('textureVelocity', VELOCITY_FRAGMENT_SHADER, dtVel);

        gpuCompute.setVariableDependencies(posVar, [posVar, velVar]);
        gpuCompute.setVariableDependencies(velVar, [posVar, velVar]);

        posVar.material.uniforms = {
          uDelta: { value: 0.016 },
        };

        velVar.material.uniforms = {
          uHomeTex: { value: homeTex },
          uTime: { value: 0 },
          uDelta: { value: 0.016 },
          uSpring: { value: 5.2 },
          uCutRadius: { value: 0.78 },
          uCutPush: { value: 3.2 },
          uCutActive: { value: 0.0 },
          uCursor: { value: new THREE.Vector3(99, 99, 0) },
          uCursorPrev: { value: new THREE.Vector3(99, 99, 0) },
          uCursorSpeed: { value: 0 },
          uDisintegrate: { value: 0.55 },
          uScrollDir: { value: 1.0 },
          uShockwaveOrigin: { value: new THREE.Vector3(0, 0, 0) },
          uShockwaveStrength: { value: 0 },
        };

        const err = gpuCompute.init();
        if (err !== null) {
          gpuCompute.dispose();
          homeTex.dispose();
          return null;
        }

        // Verify actual GPU render target completeness (GPUComputationRenderer.init() skips framebuffer status checks)
        const rawGl = gl.getContext();
        const prevRt = gl.getRenderTarget();
        gl.setRenderTarget(gpuCompute.getCurrentRenderTarget(posVar));
        const fbStatus = rawGl.checkFramebufferStatus(rawGl.FRAMEBUFFER);
        gl.setRenderTarget(prevRt);
        if (fbStatus !== rawGl.FRAMEBUFFER_COMPLETE) {
          gpuCompute.dispose();
          homeTex.dispose();
          return null;
        }

        return { gpuCompute, posVar, velVar, homeTex, dataType };
      } catch {
        gpuCompute?.dispose();
        homeTex?.dispose();
        return null;
      }
    };

    const hasFloatFbo =
      gl.capabilities.isWebGL2 && Boolean(gl.extensions.get('EXT_color_buffer_float'));
    const sim =
      (hasFloatFbo ? initSimulation(THREE.FloatType) : null) ??
      initSimulation(THREE.HalfFloatType);

    if (telemetryRef) {
      const rawGl = gl.getContext();
      const range = rawGl.getParameter(rawGl.ALIASED_POINT_SIZE_RANGE) as Float32Array | number[] | null;
      telemetryRef.current.maxPointSize = range?.[1] ? Math.round(range[1]) : 64;
      telemetryRef.current.fboPrecision = sim
        ? sim.dataType === THREE.FloatType
          ? 'FloatType'
          : 'HalfFloatType'
        : 'Static';
    }

    if (!sim) {
      console.warn('ParticleLogoModel: GPU FBO unavailable on this device, falling back to static points.');
      if (telemetryRef && !telemetryRef.current.fallbackReason) {
        telemetryRef.current.fallbackReason = 'gpu-fbo-unavailable';
      }
    }
    return sim;
  }, [texSize, count, gl, sampledHomePositions, telemetryRef]);

  const shaderMaterial = useMemo(() => {
    const rawGl = gl.getContext();
    const range = rawGl.getParameter(rawGl.ALIASED_POINT_SIZE_RANGE) as Float32Array | number[] | null;
    const maxPt = range?.[1] ? Number(range[1]) : 64.0;
    const pixelRatio = Math.min(gl.getPixelRatio(), isMobile ? 1.75 : 2.0);

    return new THREE.ShaderMaterial({
      uniforms: {
        uPositionTex: { value: null },
        uVelocityTex: { value: null },
        uPointSize: { value: 2.0 },
        uPixelRatio: { value: pixelRatio },
        uMaxPointSize: { value: maxPt },
        uStaticMode: { value: gpgpu ? 0.0 : 1.0 },
        uColorRest: { value: new THREE.Color('#B8C2D4') },
        uColorAmbientRest: { value: new THREE.Color('#5E6E8F') },
        uColorActive: { value: new THREE.Color(theme.colors.dark.primary) },
        uColorHot: { value: new THREE.Color('#8AB0FF') },
        uHeroWeight: { value: 0.0 },
        uOpacity: { value: 0.85 },
      },
      vertexShader: POINTS_VERTEX_SHADER,
      fragmentShader: POINTS_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });
  }, [gpgpu, isMobile, theme, gl]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      shaderMaterial.dispose();
      if (gpgpu) {
        gpgpu.homeTex.dispose();
        gpgpu.gpuCompute.dispose();
      }
    };
  }, [geometry, shaderMaterial, gpgpu]);

  // Direct window pointer + touch + scroll / wheel tracking (works behind any DOM layer on every page)
  const pointerState = useRef({
    ndcX: 0,
    ndcY: 0,
    down: false,
    isTouch: false,
    lastMoveTime: -99999,
    initialized: false,
  });

  const scrollBurstRef = useRef(reducedMotion ? 0.0 : 0.5); // subtle coalescence pulse on initial mount unless reducedMotion
  const scrollDirRef = useRef(1);
  const lastScrollYRef = useRef(0);
  const smoothedHeroWeight = useRef(pathname === '/' ? 1 : 0);

  const pathnameRef = useRef(pathname);
  pathnameRef.current = pathname;

  // Trigger a brief scatter-and-reassemble wave cleanly on route change
  useEffect(() => {
    if (!reducedMotion) {
      scrollBurstRef.current = Math.max(scrollBurstRef.current, 0.65);
    }
    lastScrollYRef.current = typeof window !== 'undefined' ? window.scrollY : 0;
  }, [pathname, reducedMotion]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    lastScrollYRef.current = window.scrollY;

    const updatePointer = (clientX: number, clientY: number, touch = false) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      pointerState.current.ndcX = (clientX / w) * 2 - 1;
      pointerState.current.ndcY = -(clientY / h) * 2 + 1;
      pointerState.current.lastMoveTime = performance.now();
      if (touch) pointerState.current.isTouch = true;
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY, e.pointerType === 'touch');
    };
    const onPointerDown = (e: PointerEvent) => {
      pointerState.current.down = true;
      updatePointer(e.clientX, e.clientY, e.pointerType === 'touch');
    };
    const onPointerUp = () => {
      pointerState.current.down = false;
    };
    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) {
        pointerState.current.down = true;
        updatePointer(t.clientX, t.clientY, true);
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) updatePointer(t.clientX, t.clientY, true);
    };
    const onTouchEnd = () => {
      pointerState.current.down = false;
    };

    const triggerScrollPulse = (deltaY: number) => {
      if (Math.abs(deltaY) < 0.5) return;
      scrollDirRef.current = deltaY > 0 ? 1 : -1;
      const isHeroActive = pathnameRef.current === '/' && smoothedHeroWeight.current > 0.5;
      const scrollScale = isHeroActive ? 1.0 : 0.25;
      const impulse = Math.min(0.95, Math.abs(deltaY) / 140) * scrollScale;
      scrollBurstRef.current = Math.min(1.0, Math.max(scrollBurstRef.current, impulse * 0.7) + impulse * 0.45);
    };

    const onScroll = () => {
      const sy = window.scrollY;
      const dy = sy - lastScrollYRef.current;
      lastScrollYRef.current = sy;
      triggerScrollPulse(dy);
    };

    const onWheel = (e: WheelEvent) => {
      // Immediate response even at top/bottom scroll boundaries
      triggerScrollPulse(e.deltaY);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: true });

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('wheel', onWheel);
    };
  }, []);

  // Reusable scratch math objects (zero allocations in useFrame)
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const ndcVec = useMemo(() => new THREE.Vector2(), []);
  const camDir = useMemo(() => new THREE.Vector3(), []);
  const worldCenter = useMemo(() => new THREE.Vector3(), []);
  const cutPlane = useMemo(() => new THREE.Plane(), []);
  const localHit = useMemo(() => new THREE.Vector3(), []);
  const localOffset = useMemo(() => new THREE.Vector3(), []);
  const targetWorldPos = useMemo(() => new THREE.Vector3(), []);
  const spinQuat = useMemo(() => new THREE.Quaternion(), []);
  const eulerScratch = useMemo(() => new THREE.Euler(), []);
  const prevLocalCursor = useRef(new THREE.Vector3(99, 99, 0));

  useFrame((state, delta) => {
    const mesh = pointsRef.current;
    if (!mesh) return;

    const dt = Math.min(delta, 0.04);
    const t = state.clock.elapsedTime;
    const isHome = pathname === '/';

    // Smooth camera-relative framing across every page & scroll position
    const targetHeroWeight = isHome
      ? THREE.MathUtils.clamp(1 - progressRef.current / 0.22, 0, 1)
      : 0;
    smoothedHeroWeight.current = THREE.MathUtils.damp(
      smoothedHeroWeight.current,
      targetHeroWeight,
      5.0,
      dt
    );
    const hw = smoothedHeroWeight.current;

    const aspect = size.height > 0 ? size.width / size.height : 1.6;
    const isPortraitViewport = size.width < 1024 && aspect < 1.05;

    // Desktop (>= 1024px) stays pixel-identical; portrait adjusts Z distance by aspect so full triangle stays centered without edge clipping
    const portraitZ = -Math.max(9.6, Math.min(13.2, 5.1 / Math.max(aspect, 0.42)));
    const heroX = isPortraitViewport ? 0 : 2.15;
    const heroY = isPortraitViewport ? (aspect < 0.7 ? 0.95 : 0.72) : 0.08;
    const heroZ = isPortraitViewport ? portraitZ : -8.35;

    const routeAmbientX =
      pathname === '/projects' || pathname === '/about' ? -3.5 : 3.5;
    const ambientX = isPortraitViewport ? 0 : routeAmbientX;
    const ambientY = isPortraitViewport ? 0.2 : 0.0;
    const ambientZ = isPortraitViewport ? portraitZ - 0.2 : -9.8;

    localOffset.set(
      THREE.MathUtils.lerp(ambientX, heroX, hw),
      THREE.MathUtils.lerp(ambientY, heroY, hw),
      THREE.MathUtils.lerp(ambientZ, heroZ, hw)
    );
    localOffset.applyQuaternion(camera.quaternion);
    targetWorldPos.copy(camera.position).add(localOffset);

    if (mesh.position.lengthSq() === 0 && targetWorldPos.lengthSq() > 0) {
      mesh.position.copy(targetWorldPos);
    } else {
      mesh.position.lerp(targetWorldPos, Math.min(1, dt * 10));
    }

    // Orient facing camera with gentle ambient 3D orbital sway (reduced 60% outside hero)
    const swayScale = THREE.MathUtils.lerp(0.4, 1.0, hw);
    const swayY = reducedMotion ? 0 : Math.sin(t * 0.35) * 0.17 * swayScale;
    const swayX = reducedMotion ? 0 : Math.cos(t * 0.27) * 0.06 * swayScale;
    eulerScratch.set(swayX, swayY, 0);
    spinQuat.setFromEuler(eulerScratch);
    mesh.quaternion.copy(camera.quaternion).multiply(spinQuat);
    mesh.updateMatrixWorld();

    // Update DPR uniform dynamically if browser zoom or orientation changes
    shaderMaterial.uniforms.uPixelRatio.value = Math.min(
      gl.getPixelRatio(),
      isMobile ? 1.75 : 2.0
    );

    // Dim and blue-slate tint outside home hero while keeping home hero bright near 0.92
    const heroOpacity = isPortraitViewport ? (isMobile ? 0.64 : 0.78) : 0.92;
    const ambientOpacity = gpgpu ? 0.16 : 0.10;
    shaderMaterial.uniforms.uHeroWeight.value = hw;
    shaderMaterial.uniforms.uOpacity.value = THREE.MathUtils.lerp(
      ambientOpacity,
      heroOpacity,
      hw
    );

    if (!gpgpu) {
      shaderMaterial.uniforms.uStaticMode.value = 1.0;
      return;
    }

    // Decay scroll disintegration burst smoothly so stopping scroll triggers fluid reintegration
    scrollBurstRef.current = THREE.MathUtils.damp(scrollBurstRef.current, 0, 2.55, dt);
    const activeDisintegrate =
      scrollBurstRef.current < 0.008 ? 0.0 : scrollBurstRef.current;

    gpgpu.posVar.material.uniforms.uDelta.value = dt;
    gpgpu.velVar.material.uniforms.uDelta.value = dt;
    gpgpu.velVar.material.uniforms.uTime.value = t;
    gpgpu.velVar.material.uniforms.uDisintegrate.value = activeDisintegrate;
    gpgpu.velVar.material.uniforms.uScrollDir.value = scrollDirRef.current;

    // Exact camera-facing raycast converted to model local coordinates for cursor slicing (home hero only)
    const allowHeroSlicing = isHome && hw > 0.5;
    const timeSinceMove = performance.now() - pointerState.current.lastMoveTime;
    const pointerActive = timeSinceMove < 2400;

    if (allowHeroSlicing && pointerActive) {
      camera.getWorldDirection(camDir).negate();
      worldCenter.copy(mesh.position);
      cutPlane.setFromNormalAndCoplanarPoint(camDir, worldCenter);

      ndcVec.set(pointerState.current.ndcX, pointerState.current.ndcY);
      raycaster.setFromCamera(ndcVec, camera);

      if (raycaster.ray.intersectPlane(cutPlane, localHit)) {
        mesh.worldToLocal(localHit);

        if (!pointerState.current.initialized) {
          prevLocalCursor.current.copy(localHit);
          pointerState.current.initialized = true;
        }

        const cursorPrevUniform = gpgpu.velVar.material.uniforms.uCursorPrev.value as THREE.Vector3;
        const cursorUniform = gpgpu.velVar.material.uniforms.uCursor.value as THREE.Vector3;

        cursorPrevUniform.copy(prevLocalCursor.current);
        cursorUniform.copy(localHit);

        const moveDist = localHit.distanceTo(prevLocalCursor.current);
        const speed = dt > 0 ? Math.min((moveDist / dt) * 0.32, 5.5) : 0;
        const downBoost = pointerState.current.down ? 1.55 : 1.0;

        gpgpu.velVar.material.uniforms.uCutActive.value = 1.0;
        gpgpu.velVar.material.uniforms.uCursorSpeed.value = speed * downBoost;
        gpgpu.velVar.material.uniforms.uCutRadius.value =
          (pointerState.current.down ? 1.05 : 0.78) + Math.min(speed * 0.08, 0.35);
        gpgpu.velVar.material.uniforms.uCutPush.value = 3.2 * downBoost;

        prevLocalCursor.current.copy(localHit);
      }
    } else if (allowHeroSlicing && (isMobile || pointerState.current.isTouch) && !reducedMotion && timeSinceMove > 2800) {
      // Gentle idle ripple sweep on touch phones before user interaction so particle physics remain discoverable
      const sweepX = Math.sin(t * 0.55) * 1.35;
      const sweepY = Math.cos(t * 0.42) * 0.6;
      const cursorPrevUniform = gpgpu.velVar.material.uniforms.uCursorPrev.value as THREE.Vector3;
      const cursorUniform = gpgpu.velVar.material.uniforms.uCursor.value as THREE.Vector3;
      cursorPrevUniform.copy(prevLocalCursor.current);
      localHit.set(sweepX, sweepY, 0.15);
      cursorUniform.copy(localHit);
      gpgpu.velVar.material.uniforms.uCutActive.value = 1.0;
      gpgpu.velVar.material.uniforms.uCursorSpeed.value = 0.45;
      gpgpu.velVar.material.uniforms.uCutRadius.value = 0.56;
      gpgpu.velVar.material.uniforms.uCutPush.value = 1.35;
      prevLocalCursor.current.copy(localHit);
    } else {
      pointerState.current.initialized = false;
      gpgpu.velVar.material.uniforms.uCutActive.value = 0.0;
      gpgpu.velVar.material.uniforms.uCursorSpeed.value = 0.0;
    }

    // Click shockwave impulse from TransitionLink
    if (shockwaveRef.current.active) {
      const age = (performance.now() - shockwaveRef.current.startTime) / 1000;
      if (age > 0.7) {
        shockwaveRef.current.active = false;
        gpgpu.velVar.material.uniforms.uShockwaveStrength.value = 0;
      } else {
        const originUniform = gpgpu.velVar.material.uniforms.uShockwaveOrigin.value as THREE.Vector3;
        originUniform.set(
          shockwaveRef.current.ndcX * 2.5,
          shockwaveRef.current.ndcY * 1.8,
          0
        );
        gpgpu.velVar.material.uniforms.uShockwaveStrength.value = Math.max(0, 1.0 - age / 0.7);
      }
    }

    gpgpu.gpuCompute.compute();

    shaderMaterial.uniforms.uStaticMode.value = 0.0;
    shaderMaterial.uniforms.uPositionTex.value =
      gpgpu.gpuCompute.getCurrentRenderTarget(gpgpu.posVar).texture;
    shaderMaterial.uniforms.uVelocityTex.value =
      gpgpu.gpuCompute.getCurrentRenderTarget(gpgpu.velVar).texture;
  });

  return (
    <points
      ref={pointsRef}
      geometry={geometry}
      material={shaderMaterial}
      frustumCulled={false}
    />
  );
};
