'use client';

import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ProcessStationItem, STATION_CURVE_TS } from './processContent';
import { CosmicField } from './CosmicField';
import { ProcessStations, StationPlacement } from './ProcessStations';
import { theme } from './theme';

interface ProcessCanvasProps {
  stages: ProcessStationItem[];
  progressRef: React.MutableRefObject<number>;
  activeIndex: number;
  isMobile: boolean;
  onWebGLError: () => void;
  onFpsSample?: (fps: number) => void;
}

interface SceneRigProps {
  stages: ProcessStationItem[];
  progressRef: React.MutableRefObject<number>;
  activeIndex: number;
  isMobile: boolean;
  onFpsSample?: (fps: number) => void;
}

const SceneRig: React.FC<SceneRigProps> = ({
  stages,
  progressRef,
  activeIndex,
  isMobile,
  onFpsSample,
}) => {
  const { camera } = useThree();

  // Build smooth CatmullRomCurve3 flight path
  const curve = useMemo(() => {
    const scaleX = isMobile ? 0.55 : 1;
    return new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0, 0.9, 8),
        new THREE.Vector3(-1.4 * scaleX, 0.4, -3),
        new THREE.Vector3(1.6 * scaleX, 0.9, -15),
        new THREE.Vector3(-1.6 * scaleX, 0.3, -27),
        new THREE.Vector3(1.4 * scaleX, 0.8, -39),
        new THREE.Vector3(0, 1.3, -51),
        new THREE.Vector3(0, 2.0, -60),
      ],
      false,
      'catmullrom',
      0.5
    );
  }, [isMobile]);

  // Place each of the 5 stations just ahead & slightly offset from its flight target
  const placements: StationPlacement[] = useMemo(() => {
    const lateralOffsets = [1.85, -1.85, 1.85, -1.85, 0];
    const scaleX = isMobile ? 0.5 : 1;

    return stages.map((stage, idx) => {
      const t = STATION_CURVE_TS[idx] ?? 0.5;
      const pointOnCurve = curve.getPointAt(t);
      const tangent = curve.getTangentAt(t);
      const offsetX = (lateralOffsets[idx] ?? 0) * scaleX;

      const stationPos = pointOnCurve
        .clone()
        .addScaledVector(tangent, 4.8)
        .add(new THREE.Vector3(offsetX, isMobile ? 0.4 : 0.1, 0));

      return {
        stage,
        position: stationPos,
        curveT: t,
      };
    });
  }, [curve, stages, isMobile]);

  // Smooth damped state for camera trajectory
  const smoothedProgress = useRef(0);
  const smoothedLookAt = useRef(new THREE.Vector3(0, 0.6, -4));
  const targetLookAt = useMemo(() => new THREE.Vector3(), []);
  const camPos = useMemo(() => new THREE.Vector3(), []);
  const lookAheadPt = useMemo(() => new THREE.Vector3(), []);
  const prevTangent = useMemo(() => new THREE.Vector3(), []);
  const currTangent = useMemo(() => new THREE.Vector3(), []);

  // FPS sampling for telemetry / QA
  const frameCount = useRef(0);
  const lastSampleTime = useRef(performance.now());

  useFrame((_, delta) => {
    const safeDelta = Math.min(delta, 0.1);
    const targetP = THREE.MathUtils.clamp(progressRef.current, 0, 0.995);

    // Smoothly damp scroll progress so rapid wheel ticks stay silky
    smoothedProgress.current = THREE.MathUtils.damp(
      smoothedProgress.current,
      targetP,
      4.8,
      safeDelta
    );

    const p = smoothedProgress.current;
    curve.getPointAt(p, camPos);
    camera.position.lerp(camPos, 1 - Math.exp(-8 * safeDelta));

    // Blend look-ahead along curve with subtle attraction toward active station
    const aheadP = THREE.MathUtils.clamp(p + 0.075, 0, 1);
    curve.getPointAt(aheadP, lookAheadPt);

    const activePlacement = placements[activeIndex];
    if (activePlacement && Math.abs(p - activePlacement.curveT) < 0.11) {
      targetLookAt.lerpVectors(lookAheadPt, activePlacement.position, 0.45);
    } else {
      targetLookAt.copy(lookAheadPt);
    }

    smoothedLookAt.current.lerp(targetLookAt, 1 - Math.exp(-6 * safeDelta));
    camera.lookAt(smoothedLookAt.current);

    // Gentle flight banking / roll along curve curvature
    curve.getTangentAt(Math.max(0, p - 0.015), prevTangent);
    curve.getTangentAt(Math.min(1, p + 0.015), currTangent);
    const turnRate = prevTangent.x - currTangent.x;
    const targetRoll = THREE.MathUtils.clamp(turnRate * 1.4, -0.09, 0.09);
    camera.rotation.z = THREE.MathUtils.damp(camera.rotation.z, targetRoll, 4, safeDelta);

    // Report FPS once per ~1s if requested
    if (onFpsSample) {
      frameCount.current += 1;
      const now = performance.now();
      const elapsed = now - lastSampleTime.current;
      if (elapsed >= 1000) {
        const fps = Math.round((frameCount.current * 1000) / elapsed);
        onFpsSample(fps);
        frameCount.current = 0;
        lastSampleTime.current = now;
      }
    }
  });

  return (
    <>
      <color attach="background" args={[theme.webgl.background]} />
      <fog
        attach="fog"
        args={[theme.webgl.fogColor, theme.webgl.fogNear, theme.webgl.fogFar]}
      />

      {/* Theme-Derived Cosmic Lighting */}
      <ambientLight intensity={0.75} color={theme.webgl.ambientLight} />
      <directionalLight
        position={[6, 10, 8]}
        intensity={1.3}
        color={theme.webgl.accentLight}
      />
      <directionalLight
        position={[-8, -4, -10]}
        intensity={0.8}
        color={theme.webgl.rimLight}
      />

      {/* Particle Starfield & Spline Path */}
      <CosmicField curve={curve} isMobile={isMobile} progressRef={progressRef} />

      {/* 5 Process Stations */}
      <ProcessStations
        placements={placements}
        activeIndex={activeIndex}
        isMobile={isMobile}
      />
    </>
  );
};

export const ProcessCanvas: React.FC<ProcessCanvasProps> = ({
  stages,
  progressRef,
  activeIndex,
  isMobile,
  onWebGLError,
  onFpsSample,
}) => {
  const cleanupContextListener = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      cleanupContextListener.current?.();
    };
  }, []);

  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 0.9, 8], fov: isMobile ? 62 : 52, near: 0.1, far: 100 }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
      }}
      onCreated={({ gl }) => {
        const handleLost = (e: Event) => {
          e.preventDefault();
          onWebGLError();
        };
        gl.domElement.addEventListener('webglcontextlost', handleLost, false);
        cleanupContextListener.current = () => {
          gl.domElement.removeEventListener('webglcontextlost', handleLost, false);
        };
      }}
    >
      <SceneRig
        stages={stages}
        progressRef={progressRef}
        activeIndex={activeIndex}
        isMobile={isMobile}
        onFpsSample={onFpsSample}
      />
    </Canvas>
  );
};
