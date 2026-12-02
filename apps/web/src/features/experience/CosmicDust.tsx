'use client';

import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { getRuntimeTheme } from '../process-3d/theme';

interface CosmicDustProps {
  curve: THREE.CatmullRomCurve3;
  isMobile: boolean;
  showSpine: boolean;
}

export const CosmicDust: React.FC<CosmicDustProps> = ({
  curve,
  isMobile,
  showSpine,
}) => {
  const pointsRef = useRef<THREE.Points>(null);
  const theme = useMemo(() => getRuntimeTheme(), []);

  const count = isMobile ? 280 : 720;

  const { geometry, material, spineGeometry, spineMaterial } = useMemo(() => {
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
      const radius = 3.2 + pseudoRandom(i * 5 + 11) * 18;
      const yOffset = (pseudoRandom(i * 7 + 13) - 0.5) * 13;

      positions[i * 3] = center.x + Math.cos(angle) * radius;
      positions[i * 3 + 1] = center.y + yOffset;
      positions[i * 3 + 2] = center.z + (pseudoRandom(i * 11) - 0.5) * 10;

      const roll = pseudoRandom(i * 17);
      const c = roll < 0.55 ? mutedColor : roll < 0.84 ? textColor : accentColor;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: isMobile ? 0.08 : 0.065,
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
      sizeAttenuation: true,
      depthWrite: false,
    });

    const tubeGeo = new THREE.TubeGeometry(curve, isMobile ? 72 : 140, 0.024, 6, false);
    const tubeMat = new THREE.MeshBasicMaterial({
      color: theme.colors.dark.primary,
      transparent: true,
      opacity: 0.25,
    });

    return {
      geometry: geo,
      material: mat,
      spineGeometry: tubeGeo,
      spineMaterial: tubeMat,
    };
  }, [curve, count, isMobile, theme]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
      spineGeometry.dispose();
      spineMaterial.dispose();
    };
  }, [geometry, material, spineGeometry, spineMaterial]);

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.05) * 0.015;
    }
  });

  return (
    <group>
      <points ref={pointsRef} geometry={geometry} material={material} frustumCulled={false} />
      {showSpine && <mesh geometry={spineGeometry} material={spineMaterial} />}
    </group>
  );
};
