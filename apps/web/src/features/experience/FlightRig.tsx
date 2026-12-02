'use client';

import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { STATION_CURVE_TS } from '../process-3d/processContent';

export interface RouteFlightConfig {
  waypoints: [number, number, number][];
  stationTs: readonly number[];
  ambientDrift: boolean;
}

export function getRouteFlightConfig(pathname: string, isMobile: boolean): RouteFlightConfig {
  const sx = isMobile ? 0.55 : 1;

  if (pathname === '/how-we-work') {
    return {
      waypoints: [
        [0, 0.9, 8],
        [-1.4 * sx, 0.4, -3],
        [1.6 * sx, 0.9, -15],
        [-1.6 * sx, 0.3, -27],
        [1.4 * sx, 0.8, -39],
        [0, 1.3, -51],
        [0, 2.0, -60],
      ],
      stationTs: STATION_CURVE_TS,
      ambientDrift: false,
    };
  }

  if (pathname === '/') {
    // 6 stations: Hero -> Services -> Products -> Projects -> Process -> CTA
    return {
      waypoints: [
        [0, 0.4, 9],
        [-1.1 * sx, 0.6, 1],
        [1.2 * sx, 0.3, -7],
        [-1.0 * sx, 0.7, -15],
        [1.1 * sx, 0.4, -23],
        [0, 0.8, -31],
        [0, 1.1, -38],
      ],
      stationTs: [0.05, 0.24, 0.42, 0.6, 0.78, 0.94],
      ambientDrift: false,
    };
  }

  return {
    waypoints: [
      [0, 0.4, 9],
      [0.8 * sx, 0.5, 2],
      [-0.8 * sx, 0.3, -5],
      [0, 0.4, -12],
    ],
    stationTs: [0.1, 0.5, 0.9],
    ambientDrift: true,
  };
}

interface FlightRigProps {
  curve: THREE.CatmullRomCurve3;
  stationTs: readonly number[];
  ambientDrift: boolean;
  progressRef: React.MutableRefObject<number>;
  pushImpulseRef: React.MutableRefObject<number>;
  onStationChange?: (idx: number) => void;
}

export const FlightRig: React.FC<FlightRigProps> = ({
  curve,
  stationTs,
  ambientDrift,
  progressRef,
  pushImpulseRef,
  onStationChange,
}) => {
  const { camera } = useThree();

  const smoothedProgress = useRef(0);
  const lastStation = useRef(-1);

  const camPos = useMemo(() => new THREE.Vector3(), []);
  const lookAheadPt = useMemo(() => new THREE.Vector3(), []);
  const prevTangent = useMemo(() => new THREE.Vector3(), []);
  const currTangent = useMemo(() => new THREE.Vector3(), []);
  const forwardTangent = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    smoothedProgress.current = progressRef.current;
    lastStation.current = -1;
  }, [curve, progressRef]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);

    let targetP = THREE.MathUtils.clamp(progressRef.current, 0, 0.995);
    const t = state.clock.elapsedTime;
    if (ambientDrift) {
      targetP = THREE.MathUtils.clamp(
        0.18 + Math.sin(t * 0.12) * 0.14 + targetP * 0.65,
        0,
        0.995
      );
    }

    // Single smoother on scroll progress — no stacked lerps
    smoothedProgress.current = THREE.MathUtils.damp(
      smoothedProgress.current,
      targetP,
      5.5,
      dt
    );

    const p = smoothedProgress.current;
    // On scroll-locked routes (/, /how-we-work), add gentle Z-corridor glide while resting or between stops
    const renderP = ambientDrift
      ? p
      : THREE.MathUtils.clamp(
          p + (Math.sin(t * 0.15) * 0.045 + 0.045) * (onStationChange ? 0.55 : Math.max(0.25, 1 - p * 2.2)),
          0,
          0.995
        );

    curve.getPointAt(renderP, camPos);
    curve.getTangentAt(renderP, forwardTangent);

    // Apply subtle continuous ambient camera float on every route
    camPos.x += Math.sin(t * 0.42) * 0.14;
    camPos.y += Math.cos(t * 0.33) * 0.09;

    // Apply tangent forward push during TransitionLink page transitions
    if (pushImpulseRef.current > 0.001) {
      camPos.addScaledVector(forwardTangent, pushImpulseRef.current);
    }

    camera.position.copy(camPos);

    const aheadP = THREE.MathUtils.clamp(renderP + 0.08, 0, 1);
    curve.getPointAt(aheadP, lookAheadPt);
    camera.lookAt(lookAheadPt);

    // Gentle flight banking proportional to turn curvature
    curve.getTangentAt(Math.max(0, renderP - 0.015), prevTangent);
    curve.getTangentAt(Math.min(1, renderP + 0.015), currTangent);
    const turnRate = prevTangent.x - currTangent.x;
    camera.rotation.z = THREE.MathUtils.clamp(turnRate * 1.25, -0.075, 0.075);

    if (onStationChange && !ambientDrift && stationTs.length > 0) {
      let nearestIdx = 0;
      let minDist = Infinity;
      for (let i = 0; i < stationTs.length; i++) {
        const d = Math.abs(p - (stationTs[i] ?? 0));
        if (d < minDist) {
          minDist = d;
          nearestIdx = i;
        }
      }
      if (nearestIdx !== lastStation.current) {
        lastStation.current = nearestIdx;
        onStationChange(nearestIdx);
      }
    }
  });

  return null;
};
