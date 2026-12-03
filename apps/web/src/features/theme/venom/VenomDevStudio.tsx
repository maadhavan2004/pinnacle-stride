'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTheme } from '../ThemeProvider';
import { DEFAULT_VENOM_CONFIG, VenomConfig } from './venomConfig';
import { renderVenomRoots, VenomDirection } from './venomRenderer';
import { buildRootRevealClipPath } from './venomRevealClip';
import { precomputeVenomSim, VenomSimulation } from './venomSim';

interface MockPagePreviewProps {
  mode: 'dark' | 'light';
}

const MockPagePreview: React.FC<MockPagePreviewProps> = ({ mode }) => {
  const isDark = mode === 'dark';
  return (
    <div
      className="h-full w-full select-none p-6 sm:p-12"
      style={{
        backgroundColor: isDark ? '#0B0D11' : '#FFFFFF',
        color: isDark ? '#ECEFF4' : '#0A0A0B',
      }}
    >
      <div className="mx-auto flex max-w-5xl flex-col gap-8">
        <header
          className="flex items-center justify-between border-b pb-4"
          style={{ borderColor: isDark ? '#202632' : '#E2E4E8' }}
        >
          <div className="flex items-center gap-3">
            <span
              className="inline-block h-3 w-3"
              style={{ backgroundColor: isDark ? '#3B82F6' : '#D7191F' }}
            />
            <span className="font-mono text-sm font-semibold tracking-wider uppercase">
              Pinnacle Stride
            </span>
          </div>
          <span
            className="font-mono text-xs uppercase tracking-widest"
            style={{ color: isDark ? '#9BA3B0' : '#4A4E57' }}
          >
            {isDark ? 'Dark Graphite' : 'Light Stark'}
          </span>
        </header>

        <section className="grid gap-6 md:grid-cols-2">
          <div className="space-y-4">
            <p
              className="font-mono text-xs uppercase tracking-[0.2em]"
              style={{ color: isDark ? '#60A5FA' : '#D7191F' }}
            >
              Symbiote Conversion Target
            </p>
            <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">
              Autonomous engineering for resilient web systems.
            </h1>
            <p
              className="text-sm leading-relaxed sm:text-base"
              style={{ color: isDark ? '#9BA3B0' : '#4A4E57' }}
            >
              Inspect tendril growth, multi-generation branching, jagged edge roughness,
              and pixel-aligned theme conversion from both viewport corners.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'Generations', val: '0 -> 6' },
              { label: 'Entry Points', val: 'TR + BL' },
              { label: 'Conversion', val: 'Root Clip' },
              { label: 'Retract', val: '88% - 100%' },
            ].map((item) => (
              <div
                key={item.label}
                className="border p-4"
                style={{
                  backgroundColor: isDark ? '#12161F' : '#F4F5F6',
                  borderColor: isDark ? '#232A38' : '#D5D8DE',
                }}
              >
                <div
                  className="font-mono text-[11px] uppercase tracking-wider"
                  style={{ color: isDark ? '#7C8594' : '#5E636E' }}
                >
                  {item.label}
                </div>
                <div className="mt-2 font-mono text-lg font-semibold">{item.val}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-3">
          {['01 / Root Spread', '02 / Fork & Interlock', '03 / Capillary Close'].map(
            (title) => (
              <div
                key={title}
                className="border p-5"
                style={{
                  backgroundColor: isDark ? '#12161F' : '#F4F5F6',
                  borderColor: isDark ? '#232A38' : '#D5D8DE',
                }}
              >
                <div className="font-mono text-xs font-semibold">{title}</div>
                <p
                  className="mt-2 text-xs leading-relaxed"
                  style={{ color: isDark ? '#9BA3B0' : '#4A4E57' }}
                >
                  Non-uniform angular kinks, pointed thorns, and fibrous tar hairs.
                </p>
              </div>
            )
          )}
        </section>
      </div>
    </div>
  );
};

interface SliderRowProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  onChange: (value: number) => void;
}

const SliderRow: React.FC<SliderRowProps> = ({
  label,
  value,
  min,
  max,
  step,
  unit = '',
  onChange,
}) => (
  <label className="flex flex-col gap-1 text-[11px]">
    <div className="flex items-center justify-between font-mono text-neutral-300">
      <span>{label}</span>
      <span className="text-white">
        {Number.isInteger(step) ? value : value.toFixed(2)}
        {unit}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="h-1.5 w-full cursor-pointer accent-red-600"
    />
  </label>
);

export const VenomDevStudio: React.FC = () => {
  const { toggleTheme } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [config, setConfig] = useState<VenomConfig>(DEFAULT_VENOM_CONFIG);
  const [direction, setDirection] = useState<VenomDirection>('darkToLight');
  const [progress, setProgress] = useState<number>(0.4);
  const [seed, setSeed] = useState<number>(133742);
  const [playing, setPlaying] = useState<boolean>(false);
  const [slowMo, setSlowMo] = useState<boolean>(false);
  const [loop, setLoop] = useState<boolean>(true);
  const [debugOverlay, setDebugOverlay] = useState<boolean>(false);
  const [showThemeClip, setShowThemeClip] = useState<boolean>(true);
  const [hudHidden, setHudHidden] = useState<boolean>(false);
  const [viewport, setViewport] = useState<{ w: number; h: number; dpr: number }>({
    w: 1440,
    h: 900,
    dpr: 1,
  });
  const [stats, setStats] = useState<{
    precomputeMs: number;
    drawMs: number;
    count: number;
    clipVerts: number;
  }>({
    precomputeMs: 0,
    drawMs: 0,
    count: 0,
    clipVerts: 0,
  });

  // Track viewport size
  useEffect(() => {
    const syncViewport = () => {
      setViewport({
        w: Math.max(320, window.innerWidth),
        h: Math.max(320, window.innerHeight),
        dpr: Math.min(window.devicePixelRatio || 1, config.dprCap),
      });
    };
    syncViewport();
    window.addEventListener('resize', syncViewport);
    return () => window.removeEventListener('resize', syncViewport);
  }, [config.dprCap]);

  // Precompute simulation whenever size, seed, or simulation parameters change
  const simResult = useMemo<{ sim: VenomSimulation; precomputeMs: number }>(() => {
    const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
    const isMobile = viewport.w < 768;
    const sim = precomputeVenomSim(viewport.w, viewport.h, seed, config, isMobile);
    const t1 = typeof performance !== 'undefined' ? performance.now() : 0;
    return { sim, precomputeMs: t1 - t0 };
  }, [viewport.w, viewport.h, seed, config]);

  // Clip path for dual-theme target conversion layer
  const clipPathData = useMemo(() => {
    if (!showThemeClip) return { expr: "path('M 0 0 Z')", verts: 0 };
    const expr = buildRootRevealClipPath(simResult.sim, progress, config);
    if (expr === 'none') return { expr: 'none', verts: 0 };
    let verts = 0;
    for (let i = 0; i < expr.length; i++) {
      const ch = expr.charCodeAt(i);
      if (ch === 77 || ch === 76) verts++; // 'M' or 'L'
    }
    return { expr, verts };
  }, [showThemeClip, simResult.sim, progress, config]);

  // Draw canvas whenever progress, direction, debugOverlay, config, or viewport changes
  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { w, h, dpr } = viewport;
    const pw = Math.max(1, Math.round(w * dpr));
    const ph = Math.max(1, Math.round(h * dpr));
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const t0 = performance.now();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    renderVenomRoots(ctx, simResult.sim, progress, {
      direction,
      config,
      debugOverlay,
    });
    const t1 = performance.now();

    setStats({
      precomputeMs: simResult.precomputeMs,
      drawMs: t1 - t0,
      count: simResult.sim.count,
      clipVerts: clipPathData.verts,
    });
  }, [
    viewport,
    simResult,
    progress,
    direction,
    config,
    debugOverlay,
    clipPathData.verts,
  ]);

  useEffect(() => {
    drawFrame();
  }, [drawFrame]);

  // Playback loop
  useEffect(() => {
    if (!playing) return;
    let rafId = 0;
    let lastTs = performance.now();
    const baseDur =
      viewport.w < 768 ? config.mobileDurationMs : config.desktopDurationMs;
    const durationMs = slowMo ? baseDur * 5 : baseDur;

    const tick = (now: number) => {
      const dt = now - lastTs;
      lastTs = now;
      setProgress((prev) => {
        const next = prev + dt / durationMs;
        if (next >= 1) {
          if (loop) return 0;
          setPlaying(false);
          return 1;
        }
        return next;
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [playing, slowMo, loop, viewport.w, config.mobileDurationMs, config.desktopDurationMs]);

  const fromMode: 'dark' | 'light' = direction === 'darkToLight' ? 'dark' : 'light';
  const toMode: 'dark' | 'light' = direction === 'darkToLight' ? 'light' : 'dark';

  const phaseLabel =
    progress < config.phases.startEnd
      ? 'Start'
      : progress < config.phases.spreadEnd
        ? 'Spread'
        : progress < config.phases.fillEnd
          ? 'Fill'
          : 'Withdraw';

  const updateConfig = <K extends keyof VenomConfig>(key: K, val: VenomConfig[K]) => {
    setConfig((prev) => ({ ...prev, [key]: val }));
  };

  return (
    <div
      className="relative h-screen w-screen overflow-hidden"
      data-testid="venom-studio"
      data-progress={progress.toFixed(3)}
      data-count={stats.count}
      data-clip-verts={stats.clipVerts}
    >
      {/* Origin theme backdrop */}
      <div className="absolute inset-0 z-0">
        <MockPagePreview mode={fromMode} />
      </div>

      {/* Target theme revealed strictly through jagged root clip-path */}
      {showThemeClip && (
        <div
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{ clipPath: clipPathData.expr }}
        >
          <MockPagePreview mode={toMode} />
        </div>
      )}

      {/* Symbiote canvas overlay */}
      <canvas
        ref={canvasRef}
        data-testid="venom-studio-canvas"
        className="pointer-events-none fixed inset-0 z-10 h-full w-full"
      />

      {/* Quick toggle pill */}
      <div className="fixed bottom-4 left-4 z-40 flex items-center gap-2">
        <button
          type="button"
          data-testid="toggle-hud"
          onClick={() => setHudHidden((v) => !v)}
          className="border border-neutral-700 bg-neutral-950/90 px-3 py-1.5 font-mono text-xs text-neutral-100 hover:bg-neutral-800"
        >
          {hudHidden ? 'Show Venom Controls' : 'Hide HUD'}
        </button>
      </div>

      {/* Tuning & Scrubbing HUD */}
      {!hudHidden && (
        <aside
          data-testid="venom-hud"
          className="fixed right-4 top-4 z-30 flex max-h-[calc(100vh-4.5rem)] w-[min(20rem,calc(100vw-2rem))] flex-col gap-3 overflow-y-auto border border-neutral-700 bg-neutral-950/92 p-4 text-neutral-100 backdrop-blur-md"
        >
          <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
            <div>
              <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-white">
                Venom Root Studio
              </h2>
              <p className="font-mono text-[10px] text-neutral-400">
                {viewport.w}x{viewport.h} · {phaseLabel} ({Math.round(progress * 100)}%)
              </p>
            </div>
            <button
              type="button"
              onClick={() => setConfig(DEFAULT_VENOM_CONFIG)}
              className="border border-neutral-700 px-2 py-1 font-mono text-[10px] text-neutral-300 hover:border-neutral-500 hover:text-white"
            >
              Reset
            </button>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-4 gap-1 border border-neutral-800 bg-neutral-900/70 p-2 text-center font-mono text-[10px]">
            <div>
              <div className="text-neutral-400">Segs</div>
              <div className="text-white">{stats.count}</div>
            </div>
            <div>
              <div className="text-neutral-400">Sim</div>
              <div className="text-white">{stats.precomputeMs.toFixed(1)}ms</div>
            </div>
            <div>
              <div className="text-neutral-400">Draw</div>
              <div className="text-white">{stats.drawMs.toFixed(1)}ms</div>
            </div>
            <div>
              <div className="text-neutral-400">ClipV</div>
              <div className="text-white">{stats.clipVerts}</div>
            </div>
          </div>

          {/* Timeline Scrubber */}
          <div className="space-y-1.5 border-b border-neutral-800 pb-3">
            <div className="flex items-center justify-between font-mono text-[11px]">
              <span>Progress (t)</span>
              <span className="text-red-400">
                {(progress * 100).toFixed(1)}% · {phaseLabel}
              </span>
            </div>
            <input
              data-testid="venom-scrubber"
              type="range"
              min={0}
              max={1}
              step={0.005}
              value={progress}
              onChange={(e) => {
                setPlaying(false);
                setProgress(Number(e.target.value));
              }}
              className="h-2 w-full cursor-pointer accent-red-600"
            />
            <div className="grid grid-cols-7 gap-1 pt-1">
              {[0.1, 0.25, 0.4, 0.55, 0.7, 0.85, 1.0].map((mark) => (
                <button
                  key={mark}
                  type="button"
                  data-testid={`preset-${Math.round(mark * 100)}`}
                  onClick={() => {
                    setPlaying(false);
                    setProgress(mark);
                  }}
                  className={`border py-0.5 font-mono text-[10px] ${
                    Math.abs(progress - mark) < 0.015
                      ? 'border-red-500 bg-red-600/20 text-white'
                      : 'border-neutral-700 text-neutral-300 hover:border-neutral-500'
                  }`}
                >
                  {Math.round(mark * 100)}%
                </button>
              ))}
            </div>
          </div>

          {/* Transport + Direction */}
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              data-testid="venom-play"
              onClick={() => {
                if (progress >= 0.995) setProgress(0);
                setPlaying((v) => !v);
              }}
              className="border border-neutral-600 bg-neutral-800 py-1.5 font-mono text-[11px] font-semibold text-white hover:bg-neutral-700"
            >
              {playing ? 'Pause' : 'Play'}
            </button>
            <button
              type="button"
              onClick={() => setSlowMo((v) => !v)}
              className={`border py-1.5 font-mono text-[11px] ${
                slowMo
                  ? 'border-red-500 bg-red-600/20 text-white'
                  : 'border-neutral-700 text-neutral-300'
              }`}
            >
              {slowMo ? '0.2x Slow' : '1x Speed'}
            </button>
            <button
              type="button"
              data-testid="venom-reseed"
              onClick={() => setSeed((s) => (s + 9731) >>> 0)}
              className="border border-neutral-700 py-1.5 font-mono text-[11px] text-neutral-200 hover:border-neutral-500"
            >
              Reseed
            </button>
          </div>

          <button
            type="button"
            data-testid="venom-direction"
            onClick={() =>
              setDirection((d) => (d === 'darkToLight' ? 'lightToDark' : 'darkToLight'))
            }
            className="border border-neutral-600 bg-neutral-900 py-1.5 font-mono text-[11px] text-white hover:border-neutral-400"
          >
            Direction:{' '}
            {direction === 'darkToLight'
              ? 'Dark -> Light (White Venom)'
              : 'Light -> Dark (Black Venom)'}
          </button>

          <button
            type="button"
            onClick={() => toggleTheme()}
            className="border border-red-700/70 bg-red-950/40 py-1.5 font-mono text-[11px] text-red-200 hover:bg-red-900/50"
          >
            Trigger Live ViewTransition
          </button>

          {/* Seed & Toggles */}
          <div className="flex flex-wrap items-center gap-3 border-b border-neutral-800 pb-3 font-mono text-[11px]">
            <label className="flex items-center gap-1.5">
              <input
                data-testid="venom-debug"
                type="checkbox"
                checked={debugOverlay}
                onChange={(e) => setDebugOverlay(e.target.checked)}
                className="accent-red-600"
              />
              Debug Grid/Gen
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={showThemeClip}
                onChange={(e) => setShowThemeClip(e.target.checked)}
                className="accent-red-600"
              />
              Clip Preview
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={loop}
                onChange={(e) => setLoop(e.target.checked)}
                className="accent-red-600"
              />
              Loop
            </label>
          </div>

          {/* Sliders */}
          <div className="space-y-2.5">
            <SliderRow
              label="Desktop Duration"
              value={config.desktopDurationMs}
              min={800}
              max={6000}
              step={100}
              unit="ms"
              onChange={(v) => updateConfig('desktopDurationMs', v)}
            />
            <SliderRow
              label="Leaders / Corner"
              value={config.leaderCount}
              min={4}
              max={12}
              step={1}
              onChange={(v) => updateConfig('leaderCount', v)}
            />
            <SliderRow
              label="Leader Width"
              value={config.leaderWidthPx}
              min={14}
              max={48}
              step={1}
              unit="px"
              onChange={(v) => updateConfig('leaderWidthPx', v)}
            />
            <SliderRow
              label="Branch Prob"
              value={config.branchProbability}
              min={0.1}
              max={0.7}
              step={0.02}
              onChange={(v) => updateConfig('branchProbability', v)}
            />
            <SliderRow
              label="Tip Fork Prob"
              value={config.tipForkProbability}
              min={0.02}
              max={0.45}
              step={0.02}
              onChange={(v) => updateConfig('tipForkProbability', v)}
            />
            <SliderRow
              label="Max Generation"
              value={config.maxGeneration}
              min={2}
              max={6}
              step={1}
              onChange={(v) => updateConfig('maxGeneration', v)}
            />
            <SliderRow
              label="Edge Noise Amp"
              value={config.edgeNoiseAmp}
              min={0}
              max={0.45}
              step={0.02}
              onChange={(v) => updateConfig('edgeNoiseAmp', v)}
            />
            <SliderRow
              label="Edge Wavelength"
              value={config.edgeNoiseWavelengthPx}
              min={3}
              max={16}
              step={0.5}
              unit="px"
              onChange={(v) => updateConfig('edgeNoiseWavelengthPx', v)}
            />
            <SliderRow
              label="Barb Density"
              value={config.barbDensity}
              min={0}
              max={1}
              step={0.05}
              onChange={(v) => updateConfig('barbDensity', v)}
            />
            <SliderRow
              label="Filament Density"
              value={config.filamentDensity}
              min={0}
              max={1}
              step={0.05}
              onChange={(v) => updateConfig('filamentDensity', v)}
            />
            <SliderRow
              label="Stop-Go Pulse"
              value={config.stopGoPulseStrength}
              min={0}
              max={1}
              step={0.05}
              onChange={(v) => updateConfig('stopGoPulseStrength', v)}
            />
            <SliderRow
              label="Spec Highlight"
              value={config.highlightStrength}
              min={0}
              max={1}
              step={0.05}
              onChange={(v) => updateConfig('highlightStrength', v)}
            />
            <SliderRow
              label="Taper Rate"
              value={config.taperRate}
              min={0.85}
              max={0.98}
              step={0.005}
              onChange={(v) => updateConfig('taperRate', v)}
            />
            <SliderRow
              label="Grid Cell Size"
              value={config.gridCellSizePx}
              min={16}
              max={36}
              step={2}
              unit="px"
              onChange={(v) => updateConfig('gridCellSizePx', v)}
            />
            <SliderRow
              label="Withdraw Start"
              value={config.phases.fillEnd}
              min={0.75}
              max={0.95}
              step={0.01}
              onChange={(v) =>
                updateConfig('phases', { ...config.phases, fillEnd: v })
              }
            />
          </div>
        </aside>
      )}
    </div>
  );
};
