'use client';

import React, { useMemo, useState, useEffect, useRef, useCallback, Component, ErrorInfo, ReactNode } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { useExperience, ExperienceTelemetry } from './ExperienceContext';
import { getRouteFlightConfig, FlightRig } from './FlightRig';
import { CosmicDust } from './CosmicDust';
import { getRuntimeTheme } from '../process-3d/theme';
import { ParticleLogoModel } from './particles/ParticleLogoModel';

const TelemetrySampler: React.FC<{
  telemetryRef: React.MutableRefObject<ExperienceTelemetry>;
  qualityTier: number;
  paused: boolean;
}> = ({ telemetryRef, qualityTier, paused }) => {
  const { gl, size } = useThree();
  const emaFps = useRef(60);

  useEffect(() => {
    telemetryRef.current.webglVersion = gl.capabilities.isWebGL2 ? 'WebGL2' : 'WebGL1';
    telemetryRef.current.dpr = gl.getPixelRatio();
    telemetryRef.current.viewportWidth = size.width;
    telemetryRef.current.viewportHeight = size.height;
    telemetryRef.current.qualityTier = qualityTier;
    telemetryRef.current.paused = paused;
  }, [gl, size.width, size.height, qualityTier, paused, telemetryRef]);

  useFrame((_state, delta) => {
    if (paused || delta <= 0) return;
    const instFps = Math.min(144, 1 / Math.max(delta, 0.005));
    emaFps.current = emaFps.current * 0.92 + instFps * 0.08;
    telemetryRef.current.rollingFps = Math.round(emaFps.current);
  });

  return null;
};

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
    telemetryRef,
    isMobile,
    reducedMotion,
    calmMode,
    setActiveStation,
    webGLSupported,
    setWebGLSupported,
  } = useExperience();

  const [downgradeTier, setDowngradeTier] = useState<number>(isMobile ? 1 : 0);
  const [contextLost, setContextLost] = useState<boolean>(false);
  const [isTabHidden, setIsTabHidden] = useState<boolean>(false);
  const [scrolledPastHero, setScrolledPastHero] = useState<boolean>(false);
  const [aspect, setAspect] = useState<number>(() =>
    typeof window !== 'undefined' && window.innerHeight > 0
      ? window.innerWidth / window.innerHeight
      : 1.6
  );
  const [eventSource, setEventSource] = useState<HTMLElement | undefined>(undefined);
  const cleanupContextRef = useRef<(() => void) | null>(null);

  const theme = useMemo(() => getRuntimeTheme(), []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      setEventSource(document.body);
      const onVisibility = () => {
        const hidden = document.visibilityState === 'hidden';
        setIsTabHidden(hidden);
        telemetryRef.current.paused = hidden;
      };
      document.addEventListener('visibilitychange', onVisibility);
      const onResize = () => {
        if (window.innerHeight > 0) {
          setAspect(window.innerWidth / window.innerHeight);
        }
      };
      window.addEventListener('resize', onResize, { passive: true });
      return () => {
        document.removeEventListener('visibilitychange', onVisibility);
        window.removeEventListener('resize', onResize);
        cleanupContextRef.current?.();
      };
    }

    return () => {
      cleanupContextRef.current?.();
    };
  }, [telemetryRef]);

  useEffect(() => {
    if (pathname !== '/') {
      setScrolledPastHero(false);
      return;
    }
    const syncScroll = () => {
      const next = window.scrollY > 220;
      setScrolledPastHero((prev) => (prev === next ? prev : next));
    };
    syncScroll();
    window.addEventListener('scroll', syncScroll, { passive: true });
    return () => window.removeEventListener('scroll', syncScroll);
  }, [pathname]);

  const handleStarCountChange = useCallback(
    (c: number) => {
      telemetryRef.current.starCount = c;
    },
    [telemetryRef]
  );

  const routeConfig = useMemo(
    () => getRouteFlightConfig(pathname, aspect),
    [pathname, aspect]
  );

  const curve = useMemo(() => {
    return new THREE.CatmullRomCurve3(
      routeConfig.waypoints.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
      false,
      'catmullrom',
      0.5
    );
  }, [routeConfig.waypoints]);

  if (!webGLSupported) {
    return null;
  }

  const isMutedBackdrop = pathname !== '/' || scrolledPastHero;
  const effectiveReducedMotion = reducedMotion || calmMode;
  const canvasOpacityClass = calmMode
    ? 'opacity-10'
    : isMutedBackdrop
      ? 'opacity-25'
      : 'opacity-100';

  return (
    <div
      className={`fixed inset-0 z-0 pointer-events-none transition-opacity duration-500 ease-out ${canvasOpacityClass}`}
      aria-hidden="true"
    >
      <CanvasErrorBoundary onError={() => setWebGLSupported(false)}>
        <Canvas
          dpr={[1, isMobile ? 1.75 : 2]}
          frameloop={isTabHidden || contextLost ? 'never' : calmMode ? 'demand' : 'always'}
          eventSource={eventSource}
          camera={{ position: [0, 0.4, 9], fov: 52, near: 0.1, far: 100 }}
          gl={{
            antialias: !isMobile,
            powerPreference: 'high-performance',
            alpha: false,
          }}
          onCreated={({ gl }) => {
            const onLost = (e: Event) => {
              e.preventDefault();
              setContextLost(true);
              telemetryRef.current.contextLost = true;
              telemetryRef.current.fallbackReason = 'webgl-context-lost';
            };
            const onRestored = () => {
              setContextLost(false);
              telemetryRef.current.contextLost = false;
              telemetryRef.current.fallbackReason = reducedMotion ? 'prefers-reduced-motion: reduce' : null;
            };
            const onCreationError = () => {
              setWebGLSupported(false);
              telemetryRef.current.webglSupported = false;
              telemetryRef.current.fallbackReason = 'webgl-context-creation-error';
            };
            gl.domElement.addEventListener('webglcontextlost', onLost, false);
            gl.domElement.addEventListener('webglcontextrestored', onRestored, false);
            gl.domElement.addEventListener('webglcontextcreationerror', onCreationError, false);
            cleanupContextRef.current = () => {
              gl.domElement.removeEventListener('webglcontextlost', onLost, false);
              gl.domElement.removeEventListener('webglcontextrestored', onRestored, false);
              gl.domElement.removeEventListener('webglcontextcreationerror', onCreationError, false);
            };
          }}
        >
          <PerformanceMonitor
            onDecline={() => setDowngradeTier((t) => Math.min(2, t + 1))}
            onIncline={() => setDowngradeTier((t) => Math.max(0, t - 1))}
          />
          <TelemetrySampler
            telemetryRef={telemetryRef}
            qualityTier={downgradeTier}
            paused={isTabHidden || contextLost}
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
            qualityTier={downgradeTier}
            showSpine={false}
            showAmbientRings={pathname === '/'}
            reducedMotion={effectiveReducedMotion}
            onStarCountChange={handleStarCountChange}
          />

          {/* Interactive Scroll-Disintegrating & Mouse-Sliceable Logo Particle Cloud across every public route */}
          <ParticleLogoModel
            pathname={pathname}
            progressRef={progressRef}
            isMobile={isMobile}
            downgradeTier={downgradeTier}
            reducedMotion={effectiveReducedMotion}
            shockwaveRef={shockwaveRef}
            telemetryRef={telemetryRef}
          />
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
};
