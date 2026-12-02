'use client';

import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { GPUComputationRenderer } from 'three/examples/jsm/misc/GPUComputationRenderer.js';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { MeshSurfaceSampler } from 'three/examples/jsm/math/MeshSurfaceSampler.js';
import { getRuntimeTheme } from '../../process-3d/theme';
import { ShockwaveState } from '../ExperienceContext';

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
  uniform float uPush;
  uniform float uRadius;
  uniform vec3 uCursor;
  uniform float uCursorSpeed;
  uniform vec3 uShockwaveOrigin;
  uniform float uShockwaveStrength;

  // Compact 3D divergence-free curl perturbation for fluid particle scatter
  vec3 hash33(vec3 p) {
    p = vec3(
      dot(p, vec3(127.1, 311.7, 74.7)),
      dot(p, vec3(269.5, 183.3, 246.1)),
      dot(p, vec3(113.5, 271.9, 124.6))
    );
    return fract(sin(p) * 43758.5453123) * 2.0 - 1.0;
  }

  vec3 curl(vec3 p) {
    return hash33(floor(p * 3.0) * 0.33) * 0.45 +
           vec3(
             sin(p.y * 2.3 + uTime * 1.1),
             cos(p.z * 2.1 - uTime * 0.9),
             sin(p.x * 2.7 + uTime * 1.3)
           ) * 0.55;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / resolution.xy;
    vec3 p = texture2D(texturePosition, uv).xyz;
    vec3 v = texture2D(textureVelocity, uv).xyz;
    vec3 home = texture2D(uHomeTex, uv).xyz;

    // 1. Elastic spring reintegration toward extruded logo home position
    v += (home - p) * uSpring * uDelta;

    // 2. Cursor-driven disintegration blast
    float dist = distance(p, uCursor);
    float k = smoothstep(uRadius, 0.0, dist);
    vec3 dir = normalize(p - uCursor + curl(p * 1.5 + uTime * 0.2) * 0.65 + vec3(0.0001));
    v += dir * k * uPush * (0.4 + min(uCursorSpeed, 3.5)) * uDelta * 12.0;

    // 3. Click-origin shockwave on route transition
    if (uShockwaveStrength > 0.001) {
      float sDist = distance(p, uShockwaveOrigin);
      float sMask = smoothstep(uRadius * 2.2, 0.0, sDist);
      vec3 sDir = normalize(p - uShockwaveOrigin + vec3(0.0, 0.0, 0.45));
      v += sDir * sMask * uShockwaveStrength * uDelta * 28.0;
    }

    // 4. Damping
    v *= 0.94;

    gl_FragColor = vec4(v, 1.0);
  }
`;

const POINTS_VERTEX_SHADER = /* glsl */ `
  uniform sampler2D uPositionTex;
  uniform sampler2D uVelocityTex;
  uniform float uPointSize;
  uniform float uStaticMode;
  attribute vec2 reference;
  varying float vSpeed;

  void main() {
    vec3 worldPos = position;
    float speed = 0.0;

    if (uStaticMode < 0.5) {
      worldPos = texture2D(uPositionTex, reference).xyz;
      vec3 vel = texture2D(uVelocityTex, reference).xyz;
      speed = length(vel);
    }

    vSpeed = speed;
    vec4 mvPosition = modelViewMatrix * vec4(worldPos, 1.0);
    gl_PointSize = clamp(uPointSize * (8.5 / max(-mvPosition.z, 1.0)), 1.5, 6.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const POINTS_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColorRest;
  uniform vec3 uColorActive;
  varying float vSpeed;

  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float r2 = dot(c, c);
    if (r2 > 0.25) discard;

    float alpha = 1.0 - smoothstep(0.12, 0.25, r2);
    float energy = clamp(vSpeed * 0.42, 0.0, 1.0);
    vec3 col = mix(uColorRest, uColorActive, energy);

    gl_FragColor = vec4(col, alpha * (0.85 + 0.15 * energy));
  }
`;

interface ParticleLogoModelProps {
  position: [number, number, number];
  isMobile: boolean;
  downgradeTier: number; // 0 = high (384x384), 1 = medium (256x256), 2 = low (160x160)
  reducedMotion: boolean;
  shockwaveRef: React.MutableRefObject<ShockwaveState>;
  visible: boolean;
}

export const ParticleLogoModel: React.FC<ParticleLogoModelProps> = ({
  position,
  isMobile,
  downgradeTier,
  reducedMotion,
  shockwaveRef,
  visible,
}) => {
  const { gl, camera, pointer } = useThree();
  const pointsRef = useRef<THREE.Points>(null);

  const texSize = useMemo(() => {
    if (isMobile || downgradeTier >= 2) return 256; // 65,536 particles
    if (downgradeTier === 1) return 320; // 102,400 particles
    return 384; // 147,456 particles (in 100k-260k target band)
  }, [isMobile, downgradeTier]);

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
        // Center 24x24 SVG space around (0,0,0) and flip Y upward, scale to ~4.6 units tall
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

  // Build BufferGeometry attributes (position + GPU texture lookup reference UV)
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const references = new Float32Array(count * 2);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = sampledHomePositions[i * 4]!;
      positions[i * 3 + 1] = sampledHomePositions[i * 4 + 1]!;
      positions[i * 3 + 2] = sampledHomePositions[i * 4 + 2]!;

      const x = (i % texSize) / texSize;
      const y = Math.floor(i / texSize) / texSize;
      references[i * 2] = x;
      references[i * 2 + 1] = y;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('reference', new THREE.BufferAttribute(references, 2));
    return geo;
  }, [count, texSize, sampledHomePositions]);

  // Setup GPGPU Simulation (skipped if reducedMotion or float FBO unsupported)
  const gpgpu = useMemo(() => {
    if (reducedMotion) return null;

    try {
      const gpuCompute = new GPUComputationRenderer(texSize, texSize, gl);
      if (gl.capabilities.isWebGL2 === false) {
        gpuCompute.setDataType(THREE.HalfFloatType);
      }

      const dtPos = gpuCompute.createTexture();
      const dtVel = gpuCompute.createTexture();
      const homeTex = new THREE.DataTexture(
        sampledHomePositions,
        texSize,
        texSize,
        THREE.RGBAFormat,
        THREE.FloatType
      );
      homeTex.needsUpdate = true;

      if (dtPos.image.data) dtPos.image.data.set(sampledHomePositions);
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
        uSpring: { value: 3.4 },
        uPush: { value: 1.9 },
        uRadius: { value: 1.55 },
        uCursor: { value: new THREE.Vector3(99, 99, 0) },
        uCursorSpeed: { value: 0 },
        uShockwaveOrigin: { value: new THREE.Vector3(0, 0, 0) },
        uShockwaveStrength: { value: 0 },
      };

      const err = gpuCompute.init();
      if (err !== null) {
        console.warn('GPGPU particle sim falling back to static points:', err);
        gpuCompute.dispose();
        homeTex.dispose();
        return null;
      }

      return { gpuCompute, posVar, velVar, homeTex };
    } catch {
      return null;
    }
  }, [reducedMotion, texSize, gl, sampledHomePositions]);

  const shaderMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uPositionTex: { value: null },
        uVelocityTex: { value: null },
        uPointSize: { value: isMobile ? 2.4 : 2.1 },
        uStaticMode: { value: gpgpu ? 0.0 : 1.0 },
        uColorRest: { value: new THREE.Color(theme.colors.dark.text) },
        uColorActive: { value: new THREE.Color(theme.colors.dark.primary) },
      },
      vertexShader: POINTS_VERTEX_SHADER,
      fragmentShader: POINTS_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });
  }, [gpgpu, isMobile, theme]);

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

  // Cursor raycasting onto model-depth plane + idle touch sweep
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const depthPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), -position[2]), [position]);
  const intersectPt = useMemo(() => new THREE.Vector3(), []);
  const prevCursor = useRef(new THREE.Vector3(99, 99, 0));
  const localOrigin = useMemo(() => new THREE.Vector3(position[0], position[1], position[2]), [position]);
  const lastPointerMoveTime = useRef(0);

  useEffect(() => {
    const onMove = () => {
      lastPointerMoveTime.current = performance.now();
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('touchmove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('touchmove', onMove);
    };
  }, []);

  useFrame((state, delta) => {
    if (!visible || !pointsRef.current) return;

    // Gentle floating breath even in reduced-motion static cloud? Only rotate when animated
    if (!reducedMotion) {
      pointsRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.35) * 0.14;
    }

    if (!gpgpu) {
      shaderMaterial.uniforms.uStaticMode.value = 1.0;
      return;
    }

    const dt = Math.min(delta, 0.04);
    const t = state.clock.elapsedTime;

    gpgpu.posVar.material.uniforms.uDelta.value = dt;
    gpgpu.velVar.material.uniforms.uDelta.value = dt;
    gpgpu.velVar.material.uniforms.uTime.value = t;

    // Intersect pointer ray with plane at model Z depth
    const timeSinceMove = performance.now() - lastPointerMoveTime.current;
    if (timeSinceMove < 3500) {
      raycaster.setFromCamera(pointer, camera);
      if (raycaster.ray.intersectPlane(depthPlane, intersectPt)) {
        intersectPt.sub(localOrigin);
        // Apply inverse Y rotation of group so cursor aligns with rotated particles
        intersectPt.applyAxisAngle(
          new THREE.Vector3(0, 1, 0),
          -pointsRef.current.rotation.y
        );
      }
    } else {
      // Touch / idle gentle sweep so the particle sculpture stays subtly responsive
      intersectPt.set(Math.sin(t * 0.7) * 2.2, Math.cos(t * 0.5) * 0.9, 0.25);
    }

    const cursorUniform = gpgpu.velVar.material.uniforms.uCursor.value as THREE.Vector3;
    const cursorDist = intersectPt.distanceTo(prevCursor.current);
    const cursorSpeed = dt > 0 ? Math.min(cursorDist / dt * 0.08, 3.5) : 0;

    cursorUniform.copy(intersectPt);
    prevCursor.current.copy(intersectPt);
    gpgpu.velVar.material.uniforms.uCursorSpeed.value =
      timeSinceMove < 3500 ? cursorSpeed : 0.25;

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
      position={position}
      visible={visible}
      geometry={geometry}
      material={shaderMaterial}
      frustumCulled={false}
    />
  );
};
