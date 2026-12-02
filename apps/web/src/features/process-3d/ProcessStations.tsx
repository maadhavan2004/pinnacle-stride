'use client';

import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { ProcessStationItem } from './processContent';
import { getRuntimeTheme } from './theme';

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

function drawBadgeCanvas(
  canvas: HTMLCanvasElement,
  codeLabel: string,
  title: string,
  themeColors: ReturnType<typeof getRuntimeTheme>['colors']['dark']
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = 'rgba(18, 20, 24, 0.92)';
  ctx.strokeStyle = themeColors.primary;
  ctx.lineWidth = 3;

  const r = 44;
  const x = 16;
  const y = 20;
  const w = 480;
  const h = 88;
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
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = themeColors.primary;
  ctx.font = 'bold 34px "JetBrains Mono", ui-monospace, monospace';
  ctx.textBaseline = 'middle';
  ctx.fillText(codeLabel, 54, 65);

  ctx.fillStyle = themeColors.text;
  ctx.font = '600 34px Inter, system-ui, sans-serif';
  ctx.fillText(title, 126, 65);
}

export const ProcessStations: React.FC<ProcessStationsProps> = ({
  placements,
  activeIndex,
  isMobile,
}) => {
  const runtimeTheme = useMemo(() => getRuntimeTheme(), []);

  const shared = useMemo(() => {
    const ringGeo = new THREE.TorusGeometry(1.45, 0.025, 12, 48);
    const outerRingGeo = new THREE.TorusGeometry(1.95, 0.015, 10, 48);
    const octaGeo = new THREE.OctahedronGeometry(0.75, 0);
    const boxGeo = new THREE.BoxGeometry(1.25, 1.25, 1.25);
    const boxEdgesGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.48, 1.48, 1.48));
    const knotGeo = new THREE.TorusKnotGeometry(0.58, 0.16, 56, 10);
    const shieldGeo = new THREE.IcosahedronGeometry(0.85, 0);
    const shieldEdgesGeo = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.12, 0));
    const spireGeo = new THREE.ConeGeometry(0.68, 1.85, 6);
    const pedestalGeo = new THREE.CylinderGeometry(1.1, 1.35, 0.14, 24);

    const glassMat = new THREE.MeshStandardMaterial({
      color: runtimeTheme.webgl.cardSurface,
      metalness: 0.45,
      roughness: 0.25,
      emissive: runtimeTheme.webgl.primaryLight,
      emissiveIntensity: 0.22,
      transparent: true,
      opacity: 0.9,
    });

    const accentWireMat = new THREE.MeshBasicMaterial({
      color: runtimeTheme.webgl.primaryLight,
      wireframe: true,
      transparent: true,
      opacity: 0.72,
    });

    const lineAccentMat = new THREE.LineBasicMaterial({
      color: runtimeTheme.webgl.primaryLight,
      transparent: true,
      opacity: 0.78,
    });

    const lineRimMat = new THREE.LineBasicMaterial({
      color: runtimeTheme.colors.dark.text,
      transparent: true,
      opacity: 0.55,
    });

    const ringPrimaryMat = new THREE.MeshBasicMaterial({
      color: runtimeTheme.webgl.primaryLight,
      transparent: true,
      opacity: 0.65,
    });

    const ringBorderMat = new THREE.MeshBasicMaterial({
      color: runtimeTheme.colors.dark.textMuted,
      transparent: true,
      opacity: 0.35,
    });

    const successRingMat = new THREE.MeshBasicMaterial({
      color: runtimeTheme.webgl.successLight,
      transparent: true,
      opacity: 0.8,
    });

    const pedestalMat = new THREE.MeshStandardMaterial({
      color: runtimeTheme.colors.dark.bgSubtle,
      metalness: 0.5,
      roughness: 0.4,
      emissive: runtimeTheme.webgl.primaryLight,
      emissiveIntensity: 0.08,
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
      lineRimMat,
      ringPrimaryMat,
      ringBorderMat,
      successRingMat,
      pedestalMat,
    };
  }, [runtimeTheme]);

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
      shared.lineRimMat.dispose();
      shared.ringPrimaryMat.dispose();
      shared.ringBorderMat.dispose();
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
          runtimeTheme={runtimeTheme}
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
  runtimeTheme: ReturnType<typeof getRuntimeTheme>;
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
    lineRimMat: THREE.LineBasicMaterial;
    ringPrimaryMat: THREE.MeshBasicMaterial;
    ringBorderMat: THREE.MeshBasicMaterial;
    successRingMat: THREE.MeshBasicMaterial;
    pedestalMat: THREE.MeshStandardMaterial;
  };
}

const SingleStation: React.FC<SingleStationProps> = ({
  placement,
  isActive,
  isPassed,
  isMobile,
  runtimeTheme,
  shared,
}) => {
  const coreGroupRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const scanRingRef = useRef<THREE.Mesh>(null);
  const spriteMatRef = useRef<THREE.SpriteMaterial>(null);

  const { badgeCanvas, badgeTexture } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    drawBadgeCanvas(
      canvas,
      placement.stage.codeLabel,
      placement.stage.title,
      runtimeTheme.colors.dark
    );
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    return { badgeCanvas: canvas, badgeTexture: texture };
  }, [placement.stage.codeLabel, placement.stage.title, runtimeTheme]);

  // Redraw badge canvas once web fonts (Inter, JetBrains Mono) finish loading
  useEffect(() => {
    let active = true;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!active) return;
        drawBadgeCanvas(
          badgeCanvas,
          placement.stage.codeLabel,
          placement.stage.title,
          runtimeTheme.colors.dark
        );
        badgeTexture.needsUpdate = true;
      });
    }
    return () => {
      active = false;
      badgeTexture.dispose();
    };
  }, [badgeCanvas, badgeTexture, placement.stage.codeLabel, placement.stage.title, runtimeTheme]);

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

    if (scanRingRef.current && placement.stage.step === 4) {
      scanRingRef.current.position.y = Math.sin(t * 2.2) * 0.85;
    }

    if (spriteMatRef.current) {
      const targetOpacity = isActive ? 0.98 : isPassed ? 0.55 : 0.38;
      spriteMatRef.current.opacity = THREE.MathUtils.lerp(
        spriteMatRef.current.opacity,
        targetOpacity,
        Math.min(1, delta * 5)
      );
    }
  });

  const { stage, position } = placement;

  return (
    <group position={position}>
      <mesh
        position={[0, -1.45, 0]}
        geometry={shared.pedestalGeo}
        material={shared.pedestalMat}
      />

      <mesh
        ref={outerRingRef}
        rotation={[Math.PI / 2, 0, 0]}
        geometry={shared.outerRingGeo}
        material={stage.step === 4 && isActive ? shared.successRingMat : shared.ringBorderMat}
      />

      <mesh
        ref={innerRingRef}
        geometry={shared.ringGeo}
        material={shared.ringPrimaryMat}
      />

      <group ref={coreGroupRef}>
        {stage.step === 1 && (
          <group>
            <mesh geometry={shared.octaGeo} material={shared.glassMat} />
            <mesh scale={1.18} geometry={shared.octaGeo} material={shared.accentWireMat} />
          </group>
        )}

        {stage.step === 2 && (
          <group>
            <mesh geometry={shared.boxGeo} material={shared.glassMat} />
            <lineSegments geometry={shared.boxEdgesGeo} material={shared.lineRimMat} />
          </group>
        )}

        {stage.step === 3 && (
          <group>
            <mesh geometry={shared.knotGeo} material={shared.glassMat} />
            <mesh scale={1.06} geometry={shared.knotGeo} material={shared.accentWireMat} />
          </group>
        )}

        {stage.step === 4 && (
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

      {isActive && (
        <pointLight
          position={[0, 1.2, 1.5]}
          color={stage.step === 4 ? runtimeTheme.webgl.successLight : runtimeTheme.webgl.primaryLight}
          intensity={isMobile ? 2.5 : 3.8}
          distance={12}
          decay={2}
        />
      )}

      <sprite position={[0, 1.95, 0]} scale={[2.6, 0.65, 1]}>
        <spriteMaterial
          ref={spriteMatRef}
          map={badgeTexture}
          transparent
          opacity={0.85}
          depthWrite={false}
        />
      </sprite>
    </group>
  );
};
