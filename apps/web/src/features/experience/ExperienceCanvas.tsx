'use client';

import React, { useMemo, useState, useEffect, useRef, Component, ErrorInfo, ReactNode } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { useExperience } from './ExperienceContext';
import { getRouteFlightConfig, FlightRig } from './FlightRig';
import { CosmicDust } from './CosmicDust';
import { ProcessStations, StationPlacement } from '../process-3d/ProcessStations';
import { processContent } from '../process-3d/processContent';
import { getRuntimeTheme } from '../process-3d/theme';
import { ParticleLogoModel } from './particles/ParticleLogoModel';

class CanvasErrorBoundary extends Component<
  { children: ReactNode; onError: () => void },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode; onError: () => void }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(_err: Error, _info: ErrorInfo) {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

export const ExperienceCanvas: React.FC = () => {
  const {
    pathname,
    progressRef,
    pushImpulseRef,
    shockwaveRef,
    isMobile,
    reducedMotion,
    activeStation,
    setActiveStation,
    webGLSupported,
    setWebGLSupported,
  } = useExperience();

  const [downgradeTier, setDowngradeTier] = useState<number>(0);
  const [eventSource, setEventSource] = useState<HTMLElement | undefined>(undefined);
  const cleanupContextRef = useRef<(() => void) | null>(null);

  const theme = useMemo(() => getRuntimeTheme(), []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      setEventSource(document.body);
    }

    return () => {
      cleanupContextRef.current?.();
    };
  }, []);

  const routeConfig = useMemo(
    () => getRouteFlightConfig(pathname, isMobile),
    [pathname, isMobile]
  );

  const curve = useMemo(() => {
    return new THREE.CatmullRomCurve3(
      routeConfig.waypoints.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
      false,
      'catmullrom',
      0.5
    );
  }, [routeConfig.waypoints]);

  const processPlacements: StationPlacement[] = useMemo(() => {
    const lateralOffsets = [1.85, -1.85, 1.85, -1.85, 0];
    const scaleX = isMobile ? 0.5 : 1;

    return processContent.stages.map((stage, idx) => {
      const t = routeConfig.stationTs[idx] ?? 0.5;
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
  }, [curve, isMobile, routeConfig.stationTs]);

  if (!webGLSupported) {
    return null;
  }

  const isProcessPage = pathname === '/how-we-work';
  const showLogoParticles = pathname === '/';
  const showAmbientRings = !isProcessPage && pathname !== '/';

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none"
      aria-hidden="true"
    >
      <CanvasErrorBoundary onError={() => setWebGLSupported(false)}>
        <Canvas
          dpr={[1, 2]}
          eventSource={eventSource}
          camera={{ position: [0, 0.4, 9], fov: isMobile ? 62 : 52, near: 0.1, far: 100 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            alpha: false,
          }}
          onCreated={({ gl }) => {
            const onLost = (e: Event) => {
              e.preventDefault();
              setWebGLSupported(false);
            };
            gl.domElement.addEventListener('webglcontextlost', onLost, false);
            cleanupContextRef.current = () => {
              gl.domElement.removeEventListener('webglcontextlost', onLost, false);
            };
          }}
        >
          <PerformanceMonitor
            onDecline={() => setDowngradeTier((t) => Math.min(2, t + 1))}
          />

          <color attach="background" args={[theme.webgl.background]} />
          <fog
            attach="fog"
            args={[theme.webgl.fogColor, theme.webgl.fogNear, theme.webgl.fogFar]}
          />

          <ambientLight intensity={0.75} color={theme.webgl.ambientLight} />
          <directionalLight
            position={[6, 10, 8]}
            intensity={1.35}
            color={theme.webgl.rimLight}
          />
          <directionalLight
            position={[-8, -4, -10]}
            intensity={0.9}
            color={theme.webgl.primaryLight}
          />

          <FlightRig
            curve={curve}
            stationTs={routeConfig.stationTs}
            ambientDrift={routeConfig.ambientDrift}
            progressRef={progressRef}
            pushImpulseRef={pushImpulseRef}
            onStationChange={setActiveStation}
          />

          <CosmicDust
            curve={curve}
            isMobile={isMobile}
            showSpine={isProcessPage || pathname === '/'}
            showAmbientRings={showAmbientRings}
            reducedMotion={reducedMotion}
          />

          {/* Interactive Extruded Logo Particle Disintegration Cloud on Hero */}
          {showLogoParticles && (
            <ParticleLogoModel
              position={isMobile ? [0, 1.35, 0.8] : [2.1, 0.15, 0.6]}
              isMobile={isMobile}
              downgradeTier={downgradeTier}
              reducedMotion={reducedMotion}
              shockwaveRef={shockwaveRef}
              visible={showLogoParticles}
            />
          )}

          {/* 5 Engineering Stations on /how-we-work */}
          {isProcessPage && !reducedMotion && (
            <ProcessStations
              placements={processPlacements}
              activeIndex={activeStation}
              isMobile={isMobile}
            />
          )}
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
};
