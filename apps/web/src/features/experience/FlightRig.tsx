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

export function getRouteFlightConfig(
  pathname: string,
  aspect: number = 1.6
): RouteFlightConfig {
  // Preserve 1.0 lateral amplitude on all landscape/desktop screens; smoothly taper in narrow portrait
  const sx = aspect >= 1.05 ? 1 : Math.max(0.62, aspect);

  return {
    waypoints: [
      [0, 0.4, 9],
      [0.8 * sx, 0.5, 2],
      [-0.8 * sx, 0.3, -5],
      [0, 0.4, -12],
    ],
    stationTs: pathname === '/how-we-work' ? STATION_CURVE_TS : [0.1, 0.5, 0.9],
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
    const rawScrollP = THREE.MathUtils.clamp(progressRef.current, 0, 0.995);

    let targetP = rawScrollP;
    const t = state.clock.elapsedTime;
    if (ambientDrift) {
      targetP = THREE.MathUtils.clamp(
        0.18 + Math.sin(t * 0.12) * 0.14 + rawScrollP * 0.65,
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
    curve.getPointAt(p, camPos);
    curve.getTangentAt(p, forwardTangent);

    // Apply tangent forward push during TransitionLink page transitions
    if (pushImpulseRef.current > 0.001) {
      camPos.addScaledVector(forwardTangent, pushImpulseRef.current);
    }

    camera.position.copy(camPos);

    const aheadP = THREE.MathUtils.clamp(p + 0.08, 0, 1);
    curve.getPointAt(aheadP, lookAheadPt);
    camera.lookAt(lookAheadPt);

    // Gentle flight banking proportional to turn curvature
    curve.getTangentAt(Math.max(0, p - 0.015), prevTangent);
    curve.getTangentAt(Math.min(1, p + 0.015), currTangent);
    const turnRate = prevTangent.x - currTangent.x;
    camera.rotation.z = THREE.MathUtils.clamp(turnRate * 1.25, -0.075, 0.075);

    if (onStationChange && stationTs.length > 0) {
      let nearestIdx = 0;
      let minDist = Infinity;
      for (let i = 0; i < stationTs.length; i++) {
        const d = Math.abs(rawScrollP - (stationTs[i] ?? 0));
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
