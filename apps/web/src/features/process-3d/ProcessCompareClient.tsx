'use client';

import React, { useState } from 'react';
import { Monitor, Tablet, Smartphone, RefreshCw, ExternalLink } from 'lucide-react';

type ViewportPreset = 'desktop' | 'tablet' | 'mobile' | 'custom';

const PRESET_WIDTHS: Record<Exclude<ViewportPreset, 'custom'>, number> = {
  desktop: 1440,
  tablet: 768,
  mobile: 390,
};

export const ProcessCompareClient: React.FC = () => {
  const [preset, setPreset] = useState<ViewportPreset>('desktop');
  const [customWidth, setCustomWidth] = useState<number>(1280);
  const [height, setHeight] = useState<number>(820);
  const [reloadKey, setReloadKey] = useState<number>(0);

  const activeWidth = preset === 'custom' ? customWidth : PRESET_WIDTHS[preset];

  return (
    <div className="min-h-screen bg-bg text-text p-4 sm:p-6 space-y-5">
      {/* Control Toolbar */}
      <header className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-surface border border-border">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-wider text-accent font-semibold">
            Dev Comparison Harness
          </div>
          <h1 className="text-lg font-bold text-text">
            /process-legacy vs /how-we-work (3D Fly-Through)
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPreset('desktop')}
            className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg text-xs font-mono border transition-colors ${
              preset === 'desktop'
                ? 'bg-primary text-white border-primary'
                : 'bg-bg-subtle border-border text-text-muted hover:text-text'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            Desktop (1440px)
          </button>

          <button
            type="button"
            onClick={() => setPreset('tablet')}
            className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg text-xs font-mono border transition-colors ${
              preset === 'tablet'
                ? 'bg-primary text-white border-primary'
                : 'bg-bg-subtle border-border text-text-muted hover:text-text'
            }`}
          >
            <Tablet className="w-3.5 h-3.5" />
            Tablet (768px)
          </button>

          <button
            type="button"
            onClick={() => setPreset('mobile')}
            className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg text-xs font-mono border transition-colors ${
              preset === 'mobile'
                ? 'bg-primary text-white border-primary'
                : 'bg-bg-subtle border-border text-text-muted hover:text-text'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            Mobile (390px)
          </button>

          {/* Resizable Width Slider */}
          <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-bg-subtle border border-border text-xs font-mono text-text-muted">
            <span>W:</span>
            <input
              type="range"
              min={360}
              max={1440}
              value={activeWidth}
              onChange={(e) => {
                setPreset('custom');
                setCustomWidth(Number(e.target.value));
              }}
              aria-label="Iframe viewport width"
            />
            <span className="w-12 text-right text-text">{activeWidth}px</span>
          </label>

          {/* Resizable Height Slider */}
          <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-bg-subtle border border-border text-xs font-mono text-text-muted">
            <span>H:</span>
            <input
              type="range"
              min={500}
              max={1080}
              value={height}
              onChange={(e) => setHeight(Number(e.target.value))}
              aria-label="Iframe viewport height"
            />
            <span className="w-12 text-right text-text">{height}px</span>
          </label>

          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg text-xs font-mono bg-surface border border-border hover:border-primary/50 text-text"
          >
            <RefreshCw className="w-3.5 h-3.5 text-accent" />
            Reload Both
          </button>
        </div>
      </header>

      {/* Side-by-Side Resizable Comparison Frames */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Legacy Frame */}
        <section className="rounded-xl border border-border bg-surface/70 p-3 space-y-2 overflow-x-auto">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-mono font-semibold text-text-muted">
              LEGACY — /process-legacy ({activeWidth}×{height})
            </span>
            <a
              href="/process-legacy"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-mono text-accent hover:underline"
            >
              Open tab <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <div className="overflow-auto rounded-lg border border-border bg-bg">
            <iframe
              key={`legacy-${reloadKey}`}
              title="Legacy Process Page"
              src="/process-legacy"
              style={{ width: `${activeWidth}px`, height: `${height}px`, resize: 'both' }}
              className="border-0 block mx-auto bg-bg"
            />
          </div>
        </section>

        {/* New 3D Frame */}
        <section className="rounded-xl border border-primary/40 bg-surface/70 p-3 space-y-2 overflow-x-auto">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-mono font-semibold text-accent">
              NEW 3D — /how-we-work ({activeWidth}×{height})
            </span>
            <a
              href="/how-we-work"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-mono text-accent hover:underline"
            >
              Open tab <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <div className="overflow-auto rounded-lg border border-border bg-bg">
            <iframe
              key={`new-${reloadKey}`}
              title="New 3D Process Page"
              src="/how-we-work"
              style={{ width: `${activeWidth}px`, height: `${height}px`, resize: 'both' }}
              className="border-0 block mx-auto bg-bg"
            />
          </div>
        </section>
      </div>
    </div>
  );
};
