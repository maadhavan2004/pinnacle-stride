'use client';

import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { ProcessStationItem } from './processContent';
import { theme } from './theme';

export interface StationPlacement {
  stage: ProcessStationItem;
  position: THREE.Vector3;
  curveT: number;
}

interface ProcessStationsProps {
  placements: StationPlacement[];
  activeIndex: number;
  isMobile: boolean;
}

export const ProcessStations: React.FC<ProcessStationsProps> = ({
  placements,
  activeIndex,
  isMobile,
}) => {
  // Reusable shared geometries and materials across stations for 60fps performance
  const shared = useMemo(() => {
    const ringGeo = new THREE.TorusGeometry(1.45, 0.025, 12, 64);
    const outerRingGeo = new THREE.TorusGeometry(1.95, 0.015, 10, 64);
    const octaGeo = new THREE.OctahedronGeometry(0.75, 0);
    const boxGeo = new THREE.BoxGeometry(1.25, 1.25, 1.25);
    const boxEdgesGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.48, 1.48, 1.48));
    const knotGeo = new THREE.TorusKnotGeometry(0.58, 0.16, 72, 12);
    const shieldGeo = new THREE.IcosahedronGeometry(0.85, 0);
    const shieldEdgesGeo = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.12, 0));
    const spireGeo = new THREE.ConeGeometry(0.68, 1.85, 6);
    const pedestalGeo = new THREE.CylinderGeometry(1.1, 1.35, 0.14, 24);

    const glassMat = new THREE.MeshStandardMaterial({
      color: theme.webgl.cardSurface,
      metalness: 0.45,
      roughness: 0.25,
      emissive: theme.webgl.primaryLight,
      emissiveIntensity: 0.22,
      transparent: true,
      opacity: 0.88,
    });

    const accentWireMat = new THREE.MeshBasicMaterial({
      color: theme.webgl.accentLight,
      wireframe: true,
      transparent: true,
      opacity: 0.7,
    });

    const lineAccentMat = new THREE.LineBasicMaterial({
      color: theme.webgl.accentLight,
      transparent: true,
      opacity: 0.75,
    });

    const lineBlueMat = new THREE.LineBasicMaterial({
      color: theme.webgl.rimLight,
      transparent: true,
      opacity: 0.75,
    });

    const ringPrimaryMat = new THREE.MeshBasicMaterial({
      color: theme.webgl.primaryLight,
      transparent: true,
      opacity: 0.65,
    });

    const ringBlueMat = new THREE.MeshBasicMaterial({
      color: theme.webgl.rimLight,
      transparent: true,
      opacity: 0.5,
    });

    const successRingMat = new THREE.MeshBasicMaterial({
      color: theme.webgl.successLight,
      transparent: true,
      opacity: 0.75,
    });

    const pedestalMat = new THREE.MeshStandardMaterial({
      color: theme.colors.dark.bgSubtle,
      metalness: 0.6,
      roughness: 0.35,
      emissive: theme.webgl.primaryLight,
      emissiveIntensity: 0.12,
    });

    return {
      ringGeo,
      outerRingGeo,
      octaGeo,
      boxGeo,
      boxEdgesGeo,
      knotGeo,
      shieldGeo,
      shieldEdgesGeo,
      spireGeo,
      pedestalGeo,
      glassMat,
      accentWireMat,
      lineAccentMat,
      lineBlueMat,
      ringPrimaryMat,
      ringBlueMat,
      successRingMat,
      pedestalMat,
    };
  }, []);

  useEffect(() => {
    return () => {
      shared.ringGeo.dispose();
      shared.outerRingGeo.dispose();
      shared.octaGeo.dispose();
      shared.boxGeo.dispose();
      shared.boxEdgesGeo.dispose();
      shared.knotGeo.dispose();
      shared.shieldGeo.dispose();
      shared.shieldEdgesGeo.dispose();
      shared.spireGeo.dispose();
      shared.pedestalGeo.dispose();
      shared.glassMat.dispose();
      shared.accentWireMat.dispose();
      shared.lineAccentMat.dispose();
      shared.lineBlueMat.dispose();
      shared.ringPrimaryMat.dispose();
      shared.ringBlueMat.dispose();
      shared.successRingMat.dispose();
      shared.pedestalMat.dispose();
    };
  }, [shared]);

  return (
    <group>
      {placements.map((placement, idx) => (
        <SingleStation
          key={placement.stage.id}
          placement={placement}
          isActive={idx === activeIndex}
          isPassed={idx < activeIndex}
          isMobile={isMobile}
          shared={shared}
        />
      ))}
    </group>
  );
};

interface SingleStationProps {
  placement: StationPlacement;
  isActive: boolean;
  isPassed: boolean;
  isMobile: boolean;
  shared: {
    ringGeo: THREE.TorusGeometry;
    outerRingGeo: THREE.TorusGeometry;
    octaGeo: THREE.OctahedronGeometry;
    boxGeo: THREE.BoxGeometry;
    boxEdgesGeo: THREE.EdgesGeometry;
    knotGeo: THREE.TorusKnotGeometry;
    shieldGeo: THREE.IcosahedronGeometry;
    shieldEdgesGeo: THREE.EdgesGeometry;
    spireGeo: THREE.ConeGeometry;
    pedestalGeo: THREE.CylinderGeometry;
    glassMat: THREE.MeshStandardMaterial;
    accentWireMat: THREE.MeshBasicMaterial;
    lineAccentMat: THREE.LineBasicMaterial;
    lineBlueMat: THREE.LineBasicMaterial;
    ringPrimaryMat: THREE.MeshBasicMaterial;
    ringBlueMat: THREE.MeshBasicMaterial;
    successRingMat: THREE.MeshBasicMaterial;
    pedestalMat: THREE.MeshStandardMaterial;
  };
}

const SingleStation: React.FC<SingleStationProps> = ({
  placement,
  isActive,
  isPassed,
  isMobile,
  shared,
}) => {
  const coreGroupRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const scanRingRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const speed = isActive ? 0.85 : 0.25;

    if (coreGroupRef.current) {
      coreGroupRef.current.rotation.y += delta * speed;
      coreGroupRef.current.position.y = Math.sin(t * 1.4 + placement.stage.step) * 0.16;
      const targetScale = isActive ? 1.14 : isPassed ? 0.96 : 0.92;
      coreGroupRef.current.scale.setScalar(
        THREE.MathUtils.lerp(coreGroupRef.current.scale.x, targetScale, Math.min(1, delta * 5))
      );
    }

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z -= delta * 0.35;
      outerRingRef.current.rotation.x = Math.PI / 2 + Math.sin(t * 0.5) * 0.18;
    }

    if (innerRingRef.current) {
      innerRingRef.current.rotation.x += delta * 0.45;
      innerRingRef.current.rotation.y += delta * 0.25;
    }

    // Testing stage subtle vertical scanner oscillation
    if (scanRingRef.current && placement.stage.step === 4) {
      scanRingRef.current.position.y = Math.sin(t * 2.2) * 0.85;
    }
  });

  const { stage, position } = placement;

  return (
    <group position={position}>
      {/* Base Pedestal Disk */}
      <mesh
        position={[0, -1.45, 0]}
        geometry={shared.pedestalGeo}
        material={shared.pedestalMat}
      />

      {/* Outer Orbital Halo */}
      <mesh
        ref={outerRingRef}
        rotation={[Math.PI / 2, 0, 0]}
        geometry={shared.outerRingGeo}
        material={stage.step === 4 && isActive ? shared.successRingMat : shared.ringBlueMat}
      />

      {/* Inner Orbital Ring */}
      <mesh
        ref={innerRingRef}
        geometry={shared.ringGeo}
        material={shared.ringPrimaryMat}
      />

      {/* Distinct Stage Core Sculpture */}
      <group ref={coreGroupRef}>
        {stage.step === 1 && (
          /* 01 Discovery: Compass / Radar Crystal */
          <group>
            <mesh geometry={shared.octaGeo} material={shared.glassMat} />
            <mesh scale={1.18} geometry={shared.octaGeo} material={shared.accentWireMat} />
          </group>
        )}

        {stage.step === 2 && (
          /* 02 Planning: Architectural Blueprint Cube Matrix */
          <group>
            <mesh geometry={shared.boxGeo} material={shared.glassMat} />
            <lineSegments geometry={shared.boxEdgesGeo} material={shared.lineBlueMat} />
          </group>
        )}

        {stage.step === 3 && (
          /* 03 Development: Interlocking Modular Torus Knot */
          <group>
            <mesh geometry={shared.knotGeo} material={shared.glassMat} />
            <mesh scale={1.06} geometry={shared.knotGeo} material={shared.accentWireMat} />
          </group>
        )}

        {stage.step === 4 && (
          /* 04 Testing: Precision Verification Shield + Scanner Ring */
          <group>
            <mesh geometry={shared.shieldGeo} material={shared.glassMat} />
            <lineSegments geometry={shared.shieldEdgesGeo} material={shared.lineAccentMat} />
            <mesh
              ref={scanRingRef}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[0.85, 0.85, 0.85]}
              geometry={shared.ringGeo}
              material={shared.successRingMat}
            />
          </group>
        )}

        {stage.step === 5 && (
          /* 05 Launch: Ascending Pinnacle Monolith Spire */
          <group>
            <mesh position={[0, 0.25, 0]} geometry={shared.spireGeo} material={shared.glassMat} />
            <mesh
              position={[0, 0.25, 0]}
              scale={1.1}
              geometry={shared.spireGeo}
              material={shared.accentWireMat}
            />
          </group>
        )}
      </group>

      {/* Station Point Light when active */}
      {isActive && (
        <pointLight
          position={[0, 1.2, 1.5]}
          color={stage.step === 4 ? theme.webgl.successLight : theme.webgl.accentLight}
          intensity={isMobile ? 2.5 : 4}
          distance={12}
          decay={2}
        />
      )}

      {/* Spatial 3D Badge Beacon (decorative; screen-reader text lives in DOM overlay) */}
      <Html
        position={[0, 1.85, 0]}
        center
        distanceFactor={11}
        zIndexRange={[10, 0]}
        style={{ pointerEvents: 'none' }}
      >
        <div
          aria-hidden="true"
          className={`transition-all duration-300 px-3 py-1.5 rounded-full backdrop-blur-md border text-[11px] font-mono whitespace-nowrap flex items-center gap-2 ${
            isActive
              ? 'opacity-100 scale-105 bg-surface/90 border-accent text-text shadow-[0_0_18px_rgba(192,132,252,0.45)]'
              : isPassed
              ? 'opacity-65 scale-95 bg-surface/70 border-primary/40 text-text-muted'
              : 'opacity-40 scale-90 bg-surface/50 border-border text-text-subtle'
          }`}
        >
          <span className="font-bold text-accent">{stage.codeLabel}</span>
          <span className="font-semibold">{stage.title}</span>
        </div>
      </Html>
    </group>
  );
};
