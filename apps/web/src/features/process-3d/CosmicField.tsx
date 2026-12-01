'use client';

import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { theme } from './theme';

interface CosmicFieldProps {
  curve: THREE.CatmullRomCurve3;
  isMobile: boolean;
  progressRef: React.MutableRefObject<number>;
}

export const CosmicField: React.FC<CosmicFieldProps> = ({
  curve,
  isMobile,
  progressRef,
}) => {
  const starMeshRef = useRef<THREE.InstancedMesh>(null);
  const streakMeshRef = useRef<THREE.InstancedMesh>(null);

  const starCount = isMobile ? 260 : 620;
  const streakCount = isMobile ? 35 : 85;

  // Deterministic pseudo-random helper so particles are consistent across renders
  const pseudoRandom = (seed: number) => {
    const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  };

  const { starGeometry, starMaterial, starMatrices, starColors } = useMemo(() => {
    const geo = new THREE.OctahedronGeometry(0.06, 0);
    const mat = new THREE.MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.72,
    });

    const matrices: THREE.Matrix4[] = [];
    const colors: THREE.Color[] = [];
    const dummy = new THREE.Object3D();

    const primary = new THREE.Color(theme.colors.dark.primary);
    const accent = new THREE.Color(theme.colors.dark.accent);
    const blue = new THREE.Color(theme.colors.dark.celestialBlue);
    const starWhite = new THREE.Color(theme.colors.dark.text);

    for (let i = 0; i < starCount; i++) {
      const t = pseudoRandom(i + 1);
      const center = curve.getPointAt(t);
      const angle = pseudoRandom(i * 3 + 7) * Math.PI * 2;
      const radius = 3.5 + pseudoRandom(i * 5 + 11) * 18;
      const yOffset = (pseudoRandom(i * 7 + 13) - 0.5) * 14;

      dummy.position.set(
        center.x + Math.cos(angle) * radius,
        center.y + yOffset,
        center.z + Math.sin(angle) * radius * 0.4 + (pseudoRandom(i * 11) - 0.5) * 10
      );
      const s = 0.4 + pseudoRandom(i * 13) * 1.4;
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      matrices.push(dummy.matrix.clone());

      const colorRoll = pseudoRandom(i * 17);
      if (colorRoll < 0.45) colors.push(starWhite);
      else if (colorRoll < 0.72) colors.push(accent);
      else if (colorRoll < 0.9) colors.push(blue);
      else colors.push(primary);
    }

    return {
      starGeometry: geo,
      starMaterial: mat,
      starMatrices: matrices,
      starColors: colors,
    };
  }, [curve, starCount]);

  const { streakGeometry, streakMaterial, streakData } = useMemo(() => {
    const geo = new THREE.BoxGeometry(0.018, 0.018, 0.85);
    const mat = new THREE.MeshBasicMaterial({
      color: theme.colors.dark.accent,
      transparent: true,
      opacity: 0.35,
    });

    const items: {
      tOffset: number;
      radialX: number;
      radialY: number;
      speed: number;
    }[] = [];

    for (let i = 0; i < streakCount; i++) {
      const angle = pseudoRandom(i * 19 + 3) * Math.PI * 2;
      const radius = 2.6 + pseudoRandom(i * 23 + 5) * 6.5;
      items.push({
        tOffset: pseudoRandom(i * 29),
        radialX: Math.cos(angle) * radius,
        radialY: Math.sin(angle) * radius * 0.65,
        speed: 0.018 + pseudoRandom(i * 31) * 0.025,
      });
    }

    return { streakGeometry: geo, streakMaterial: mat, streakData: items };
  }, [streakCount]);

  // Subtle spline spine line showing the cosmic path ahead
  const pathTubeGeometry = useMemo(() => {
    return new THREE.TubeGeometry(curve, isMobile ? 80 : 160, 0.035, 6, false);
  }, [curve, isMobile]);

  const pathTubeMaterial = useMemo(() => {
    return new THREE.MeshBasicMaterial({
      color: theme.webgl.primaryLight,
      transparent: true,
      opacity: 0.32,
    });
  }, []);

  // Populate static star instanced matrices & colors once
  useEffect(() => {
    const mesh = starMeshRef.current;
    if (!mesh) return;
    for (let i = 0; i < starCount; i++) {
      mesh.setMatrixAt(i, starMatrices[i]!);
      mesh.setColorAt(i, starColors[i]!);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [starCount, starMatrices, starColors]);

  // Clean up GPU geometries and materials on unmount
  useEffect(() => {
    return () => {
      starGeometry.dispose();
      starMaterial.dispose();
      streakGeometry.dispose();
      streakMaterial.dispose();
      pathTubeGeometry.dispose();
      pathTubeMaterial.dispose();
    };
  }, [
    starGeometry,
    starMaterial,
    streakGeometry,
    streakMaterial,
    pathTubeGeometry,
    pathTubeMaterial,
  ]);

  const dummyStreak = useMemo(() => new THREE.Object3D(), []);
  const tangentVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    const mesh = streakMeshRef.current;
    if (!mesh) return;

    const elapsed = state.clock.elapsedTime;
    const scrollBoost = progressRef.current * 0.15;

    for (let i = 0; i < streakCount; i++) {
      const item = streakData[i]!;
      const t = (item.tOffset + elapsed * item.speed + scrollBoost) % 1;
      const pt = curve.getPointAt(t);
      curve.getTangentAt(t, tangentVec);

      dummyStreak.position.set(
        pt.x + item.radialX,
        pt.y + item.radialY,
        pt.z
      );
      dummyStreak.lookAt(
        dummyStreak.position.x + tangentVec.x,
        dummyStreak.position.y + tangentVec.y,
        dummyStreak.position.z + tangentVec.z
      );
      dummyStreak.updateMatrix();
      mesh.setMatrixAt(i, dummyStreak.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      {/* Guiding Flight Spine */}
      <mesh geometry={pathTubeGeometry} material={pathTubeMaterial} />

      {/* Instanced Starfield */}
      <instancedMesh
        ref={starMeshRef}
        args={[starGeometry, starMaterial, starCount]}
        frustumCulled={false}
      />

      {/* Subtle Speed Streaks */}
      <instancedMesh
        ref={streakMeshRef}
        args={[streakGeometry, streakMaterial, streakCount]}
        frustumCulled={false}
      />
    </group>
  );
};
