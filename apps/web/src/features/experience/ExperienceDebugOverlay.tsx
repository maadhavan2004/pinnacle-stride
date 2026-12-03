'use client';

import React, { useEffect, useState } from 'react';
import { useExperience, ExperienceTelemetry } from './ExperienceContext';

export const ExperienceDebugOverlay: React.FC = () => {
  const { telemetryRef, pathname, webGLSupported, reducedMotion } = useExperience();
  const [snap, setSnap] = useState<ExperienceTelemetry | null>(null);
  const [extInfo, setExtInfo] = useState<{ floatFbo: boolean; halfFbo: boolean }>({
    floatFbo: false,
    halfFbo: false,
  });

  useEffect(() => {
    try {
      const c = document.createElement('canvas');
      const gl2 = c.getContext('webgl2');
      const gl = gl2 || c.getContext('webgl');
      if (gl) {
        setExtInfo({
          floatFbo: Boolean(
            gl2 ? gl2.getExtension('EXT_color_buffer_float') : gl.getExtension('OES_texture_float')
          ),
          halfFbo: Boolean(
            gl2
              ? gl2.getExtension('EXT_color_buffer_half_float') || gl2.getExtension('EXT_color_buffer_float')
              : gl.getExtension('OES_texture_half_float')
          ),
        });
      }
    } catch {
      // Ignore feature probe errors
    }

    const update = () => {
      setSnap({
        ...telemetryRef.current,
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
        dpr: window.devicePixelRatio || 1,
      });
    };
    update();
    const id = window.setInterval(update, 350);
    return () => window.clearInterval(id);
  }, [telemetryRef]);

  if (!snap) return null;

  const isProcessStatic = pathname === '/how-we-work' && (reducedMotion || !webGLSupported);
  const staticActive = !webGLSupported || snap.fboPrecision === 'Static' || isProcessStatic;
  const staticReason = !webGLSupported
    ? snap.fallbackReason || 'webgl-unsupported'
    : isProcessStatic
    ? 'StaticProcessFallback (' + (reducedMotion ? 'prefers-reduced-motion' : 'no-webgl') + ')'
    : snap.fboPrecision === 'Static'
    ? snap.fallbackReason || 'gpu-fbo-unavailable'
    : 'none';

  return (
    <aside
      data-testid="experience-debug"
      className="fixed left-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-[80] max-w-[330px] rounded-xl border border-primary/40 bg-bg/95 p-3 text-[12px] leading-snug font-mono text-text shadow-lg pointer-events-auto select-text"
    >
      <div className="flex items-center justify-between border-b border-border pb-1.5 mb-1.5 font-semibold text-primary">
        <span>AGY WebGL Debug (?debug=1)</span>
        <span>{snap.rollingFps} FPS</span>
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-2.5 gap-y-0.5 text-[11px]">
        <dt className="text-text-subtle">Viewport:</dt>
        <dd>{snap.viewportWidth}x{snap.viewportHeight} (dpr {snap.dpr})</dd>
        <dt className="text-text-subtle">isMobile:</dt>
        <dd>{String(snap.isMobile)} [{snap.isMobileCondition}]</dd>
        <dt className="text-text-subtle">ReducedMotion:</dt>
        <dd>{snap.reducedMotion ? 'reduce' : 'no-preference'}</dd>
        <dt className="text-text-subtle">WebGL:</dt>
        <dd>{snap.webglVersion} (FBO: {snap.fboPrecision})</dd>
        <dt className="text-text-subtle">Float / Half:</dt>
        <dd>{String(extInfo.floatFbo)} / {String(extInfo.halfFbo)}</dd>
        <dt className="text-text-subtle">MaxPointSize:</dt>
        <dd>{snap.maxPointSize}px</dd>
        <dt className="text-text-subtle">QualityTier:</dt>
        <dd>Tier {snap.qualityTier} (stars {snap.starCount})</dd>
        <dt className="text-text-subtle">Particles:</dt>
        <dd>{snap.particleCount.toLocaleString()}</dd>
        <dt className="text-text-subtle">Ctx / Pause:</dt>
        <dd>lost={String(snap.contextLost)} paused={String(snap.paused)}</dd>
        <dt className="text-text-subtle">StaticFallback:</dt>
        <dd>{staticActive ? `ACTIVE (${staticReason})` : 'INACTIVE'}</dd>
      </dl>
    </aside>
  );
};
