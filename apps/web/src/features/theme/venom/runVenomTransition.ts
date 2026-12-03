import { DEFAULT_VENOM_CONFIG, VenomConfig } from './venomConfig';
import { VenomDirection, renderVenomRoots } from './venomRenderer';
import { buildRootRevealClipPath } from './venomRevealClip';
import { precomputeVenomSim } from './venomSim';

export interface VenomTransitionParams {
  from: 'dark' | 'light';
  to: 'dark' | 'light';
  applyTheme: () => void;
  reducedMotion: boolean;
}

interface ViewTransitionLike {
  ready: Promise<void>;
  finished: Promise<void>;
}

type DocumentWithVT = Document & {
  startViewTransition?: (cb: () => void) => ViewTransitionLike;
};

function getSlowMultiplier(): number {
  if (typeof window === 'undefined') return 1;
  const raw = new URLSearchParams(window.location.search).get('venomSlow');
  const parsed = raw ? Number(raw) : 1;
  if (!Number.isFinite(parsed) || parsed < 1) return 1;
  return Math.min(20, parsed);
}

function isForcedFallback(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('venomFallback') === '1';
}

function getDurationMs(config: VenomConfig): number {
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const base = isMobile ? config.mobileDurationMs : config.desktopDurationMs;
  return base * getSlowMultiplier();
}

function createOverlayCanvas(
  width: number,
  height: number,
  config: VenomConfig
): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} {
  const dpr = Math.min(window.devicePixelRatio || 1, config.dprCap);
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.dataset.testid = 'venom-transition-canvas';
  canvas.style.position = 'fixed';
  canvas.style.inset = '0';
  canvas.style.margin = '0';
  canvas.style.padding = '0';
  canvas.style.border = '0';
  canvas.style.outline = 'none';
  canvas.style.background = 'transparent';
  canvas.style.width = '100vw';
  canvas.style.height = '100vh';
  canvas.style.zIndex = '2147483647';
  canvas.style.pointerEvents = 'none';
  canvas.style.setProperty('view-transition-name', 'venom-overlay');
  canvas.width = Math.max(1, Math.round(width * dpr));
  canvas.height = Math.max(1, Math.round(height * dpr));

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('2D canvas context unavailable');
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { canvas, ctx };
}

/**
 * Cover-then-Retract fallback (when View Transitions API is unavailable or forced via ?venomFallback=1):
 * Roots grow, branch, and thicken across 0..fillEnd until the viewport is covered,
 * theme swaps underneath opaque tar at fillEnd, then strands retract back into both corners.
 */
function runCoverRetractFallback(
  direction: VenomDirection,
  durationMs: number,
  applyTheme: () => void,
  config: VenomConfig
): Promise<void> {
  return new Promise((resolve) => {
    const width = window.innerWidth || 1280;
    const height = window.innerHeight || 720;
    const isMobile = width < 768;
    const seed = (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
    const sim = precomputeVenomSim(width, height, seed, config, isMobile);
    const { canvas, ctx } = createOverlayCanvas(width, height, config);
    canvas.style.removeProperty('view-transition-name');
    document.body.appendChild(canvas);

    const start = performance.now();
    let swapped = false;
    let rafId = 0;

    const cleanup = () => {
      cancelAnimationFrame(rafId);
      canvas.remove();
      delete document.documentElement.dataset.themeTransitioning;
      resolve();
    };

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);

      if (!swapped && t >= config.phases.fillEnd) {
        swapped = true;
        applyTheme();
      }

      renderVenomRoots(ctx, sim, t, { direction, config });

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        cleanup();
      }
    };

    rafId = requestAnimationFrame(tick);
  });
}

export async function runVenomTransition({
  from,
  to,
  applyTheme,
  reducedMotion,
}: VenomTransitionParams): Promise<void> {
  if (typeof window === 'undefined' || typeof document === 'undefined' || reducedMotion) {
    applyTheme();
    return;
  }

  const config = DEFAULT_VENOM_CONFIG;
  const direction: VenomDirection =
    from === 'dark' && to === 'light' ? 'darkToLight' : 'lightToDark';
  const durationMs = getDurationMs(config);
  const doc = document as DocumentWithVT;

  document.documentElement.dataset.themeTransitioning = 'true';

  if (isForcedFallback() || typeof doc.startViewTransition !== 'function') {
    await runCoverRetractFallback(direction, durationMs, applyTheme, config);
    return;
  }

  const width = window.innerWidth || 1280;
  const height = window.innerHeight || 720;
  const isMobile = width < 768;
  const seed = (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
  const sim = precomputeVenomSim(width, height, seed, config, isMobile);

  let canvas: HTMLCanvasElement | null = null;
  let clipStyleEl: HTMLStyleElement | null = null;
  let rafId = 0;

  try {
    const overlay = createOverlayCanvas(width, height, config);
    canvas = overlay.canvas;
    const ctx = overlay.ctx;
    document.body.appendChild(canvas);

    const holdKeyframes =
      '@keyframes venom-vt-hold{from{opacity:1;}to{opacity:1;}}';
    const holdRules =
      '::view-transition-old(root),::view-transition-new(root),::view-transition-group(venom-overlay),::view-transition-new(venom-overlay){animation:venom-vt-hold 120s linear !important;}';

    clipStyleEl = document.createElement('style');
    clipStyleEl.dataset.testid = 'venom-clip-style';
    clipStyleEl.textContent = `${holdKeyframes}${holdRules}::view-transition-new(root){clip-path:path('M 0 0 Z');}`;
    document.head.appendChild(clipStyleEl);

    const vt = doc.startViewTransition(() => {
      applyTheme();
    });

    await vt.ready;

    const startTime = performance.now();
    let clipCleared = false;
    let lastClipT = -1;

    await new Promise<void>((resolve) => {
      const renderTick = (now: number) => {
        const t = Math.min(1, (now - startTime) / durationMs);

        if (!clipCleared && clipStyleEl && (t - lastClipT >= 0.008 || t >= config.phases.fillEnd - 0.015)) {
          lastClipT = t;
          const clipExpr = buildRootRevealClipPath(sim, t, config);
          if (clipExpr === 'none') {
            clipCleared = true;
            clipStyleEl.textContent = `${holdKeyframes}${holdRules}::view-transition-new(root){clip-path:none;}`;
          } else {
            clipStyleEl.textContent = `${holdKeyframes}${holdRules}::view-transition-new(root){clip-path:${clipExpr};}`;
          }
        }

        renderVenomRoots(ctx, sim, t, { direction, config });

        if (t < 1) {
          rafId = requestAnimationFrame(renderTick);
        } else {
          if (clipStyleEl) {
            clipStyleEl.textContent =
              '::view-transition-old(root),::view-transition-new(root),::view-transition-group(venom-overlay),::view-transition-new(venom-overlay){animation:none !important;}';
          }
          resolve();
        }
      };

      rafId = requestAnimationFrame(renderTick);
    });

    await vt.finished.catch(() => {});
  } catch {
    applyTheme();
  } finally {
    cancelAnimationFrame(rafId);
    clipStyleEl?.remove();
    canvas?.remove();
    delete document.documentElement.dataset.themeTransitioning;
  }
}
