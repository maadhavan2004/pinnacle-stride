'use client';

import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { getRuntimeTheme } from '../process-3d/theme';

interface CosmicDustProps {
  curve: THREE.CatmullRomCurve3;
  qualityTier?: number;
  showSpine: boolean;
  showAmbientRings?: boolean;
  reducedMotion?: boolean;
  onStarCountChange?: (count: number) => void;
}

const MAX_STARS = 880;

export const CosmicDust: React.FC<CosmicDustProps> = ({
  curve,
  qualityTier = 0,
  showSpine,
  showAmbientRings = false,
  reducedMotion = false,
  onStarCountChange,
}) => {
  const pointsRef = useRef<THREE.Points>(null);
  const ringsGroupRef = useRef<THREE.Group>(null);
  const theme = useMemo(() => getRuntimeTheme(), []);

  const count = MAX_STARS;

  const {
    geometry,
    material,
    spineGeometry,
    spineMaterial,
    ringGeometry,
    ringMaterial,
    ringAnchors,
  } = useMemo(() => {
    const pseudoRandom = (seed: number) => {
      const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
      return x - Math.floor(x);
    };

    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const textColor = new THREE.Color(theme.colors.dark.text);
    const mutedColor = new THREE.Color(theme.colors.dark.textMuted);
    const accentColor = new THREE.Color(theme.colors.dark.primary);

    for (let i = 0; i < count; i++) {
      const t = pseudoRandom(i + 1);
      const center = curve.getPointAt(t);
      const angle = pseudoRandom(i * 3 + 7) * Math.PI * 2;
      const radius = 2.6 + pseudoRandom(i * 5 + 11) * 18;
      const yOffset = (pseudoRandom(i * 7 + 13) - 0.5) * 13;

      positions[i * 3] = center.x + Math.cos(angle) * radius;
      positions[i * 3 + 1] = center.y + yOffset;
      positions[i * 3 + 2] = center.z + (pseudoRandom(i * 11) - 0.5) * 10;

      const roll = pseudoRandom(i * 17);
      const c = roll < 0.45 ? mutedColor : roll < 0.78 ? textColor : accentColor;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.08,
      vertexColors: true,
      transparent: true,
      opacity: 0.35,
      sizeAttenuation: true,
      depthWrite: false,
    });

    const tubeGeo = new THREE.TubeGeometry(curve, 140, 0.008, 6, false);
    const tubeMat = new THREE.MeshBasicMaterial({
      color: theme.colors.dark.primary,
      transparent: true,
      opacity: 0.22,
    });

    // Subtle geometric architectural rings along corridor for ambient 3D pages
    const rGeo = new THREE.TorusGeometry(2.8, 0.012, 10, 64);
    const rMat = new THREE.MeshBasicMaterial({
      color: theme.colors.dark.primary,
      transparent: true,
      opacity: 0.08,
    });

    const anchors = [0.08, 0.26, 0.46, 0.68, 0.88].map((t, idx) => {
      const pt = curve.getPointAt(t);
      return {
        pos: [
          pt.x + (idx % 2 === 0 ? -1.4 : 1.4),
          pt.y + 0.15,
          pt.z - 2.8,
        ] as [number, number, number],
        scale: 0.95 + (idx % 3) * 0.22,
      };
    });

    return {
      geometry: geo,
      material: mat,
      spineGeometry: tubeGeo,
      spineMaterial: tubeMat,
      ringGeometry: rGeo,
      ringMaterial: rMat,
      ringAnchors: anchors,
    };
  }, [curve, count, theme]);

  useEffect(() => {
    const activeStars = qualityTier >= 2 ? 480 : qualityTier === 1 ? 680 : MAX_STARS;
    geometry.setDrawRange(0, activeStars);
    onStarCountChange?.(activeStars);
  }, [geometry, qualityTier, onStarCountChange]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
      spineGeometry.dispose();
      spineMaterial.dispose();
      ringGeometry.dispose();
      ringMaterial.dispose();
    };
  }, [geometry, material, spineGeometry, spineMaterial, ringGeometry, ringMaterial]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    if (pointsRef.current) {
      pointsRef.current.rotation.z = Math.sin(t * 0.12) * 0.055;
      pointsRef.current.rotation.y = Math.cos(t * 0.09) * 0.04;
    }
    if (ringsGroupRef.current && showAmbientRings) {
      ringsGroupRef.current.children.forEach((child, i) => {
        child.rotation.z += delta * (0.12 + i * 0.04);
        child.rotation.x = Math.PI * 0.35 + Math.sin(t * 0.4 + i) * 0.15;
      });
    }
  });

  return (
    <group>
      <points ref={pointsRef} geometry={geometry} material={material} frustumCulled={false} />
      {showSpine && <mesh geometry={spineGeometry} material={spineMaterial} />}
      {showAmbientRings && (
        <group ref={ringsGroupRef}>
          {ringAnchors.map((anchor, idx) => (
            <mesh
              key={idx}
              position={anchor.pos}
              scale={anchor.scale}
              geometry={ringGeometry}
              material={ringMaterial}
            />
          ))}
        </group>
      )}
    </group>
  );
};
