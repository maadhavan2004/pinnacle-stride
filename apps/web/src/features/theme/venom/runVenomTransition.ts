import {
  VENOM_TUNABLES,
  buildVenomKeyframes,
  createVenomSeed,
  sampleVenomField,
} from './venomField';
import { VenomDirection, renderVenomOverlay } from './venomRenderer';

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

function getDurationMs(): number {
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const base = isMobile
    ? VENOM_TUNABLES.mobileDurationMs
    : VENOM_TUNABLES.desktopDurationMs;
  return base * getSlowMultiplier();
}

function createOverlayCanvas(width: number, height: number): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} {
  const dpr = Math.min(window.devicePixelRatio || 1, VENOM_TUNABLES.dprCap);
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.setAttribute('popover', 'manual');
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
  canvas.style.maxWidth = 'none';
  canvas.style.maxHeight = 'none';
  canvas.style.zIndex = '2147483647';
  canvas.style.pointerEvents = 'none';
  canvas.width = Math.max(1, Math.round(width * dpr));
  canvas.height = Math.max(1, Math.round(height * dpr));

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('2D canvas context unavailable');
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { canvas, ctx };
}

function attachOverlayCanvas(canvas: HTMLCanvasElement): void {
  document.body.appendChild(canvas);
  try {
    (canvas as HTMLElement & { showPopover?: () => void }).showPopover?.();
  } catch {
    // Browsers without Popover API fall back to high fixed z-index
  }
}

/**
 * Fallback animation when View Transitions API is unavailable (e.g. Firefox / older Safari):
 * opaque symbiote expands from both corners until covering the viewport, swaps theme
 * underneath the liquid, then smoothly dissolves away.
 */
function runCanvasFallback(
  direction: VenomDirection,
  durationMs: number,
  applyTheme: () => void
): Promise<void> {
  return new Promise((resolve) => {
    const width = window.innerWidth || 1280;
    const height = window.innerHeight || 720;
    const { canvas, ctx } = createOverlayCanvas(width, height);
    attachOverlayCanvas(canvas);

    const seed = createVenomSeed();
    const coverDuration = durationMs * 0.78;
    const fadeDuration = Math.max(240, durationMs * 0.22);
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
      const elapsed = now - start;

      if (elapsed <= coverDuration) {
        const p = Math.min(1, elapsed / coverDuration);
        const sample = sampleVenomField(p, width, height, seed);
        renderVenomOverlay(ctx, width, height, sample, seed, {
          direction,
          solidFill: true,
          alpha: 1,
        });
        rafId = requestAnimationFrame(tick);
        return;
      }

      if (!swapped) {
        swapped = true;
        applyTheme();
      }

      const fadeProgress = Math.min(1, (elapsed - coverDuration) / fadeDuration);
      const sample = sampleVenomField(1, width, height, seed);
      renderVenomOverlay(ctx, width, height, sample, seed, {
        direction,
        solidFill: true,
        alpha: 1 - fadeProgress * fadeProgress,
      });

      if (fadeProgress < 1) {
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

  const direction: VenomDirection =
    from === 'dark' && to === 'light' ? 'darkToLight' : 'lightToDark';
  const durationMs = getDurationMs();
  const doc = document as DocumentWithVT;

  document.documentElement.dataset.themeTransitioning = 'true';

  if (typeof doc.startViewTransition !== 'function') {
    await runCanvasFallback(direction, durationMs, applyTheme);
    return;
  }

  const width = window.innerWidth || 1280;
  const height = window.innerHeight || 720;
  const seed = createVenomSeed();
  const keyframes = buildVenomKeyframes(width, height, seed);

  let canvas: HTMLCanvasElement | null = null;
  let rafId = 0;

  try {
    const vt = doc.startViewTransition(() => {
      applyTheme();
    });

    await vt.ready;

    const overlay = createOverlayCanvas(width, height);
    canvas = overlay.canvas;
    const ctx = overlay.ctx;
    attachOverlayCanvas(canvas);

    const anim = document.documentElement.animate(keyframes, {
      duration: durationMs,
      easing: 'linear',
      fill: 'forwards',
      pseudoElement: '::view-transition-new(root)',
    });

    const startTime = performance.now();

    await new Promise<void>((resolve) => {
      let finished = false;
      const done = () => {
        if (finished) return;
        finished = true;
        cancelAnimationFrame(rafId);
        resolve();
      };

      const renderTick = (now: number) => {
        const p = Math.min(1, (now - startTime) / durationMs);
        const sample = sampleVenomField(p, width, height, seed);
        renderVenomOverlay(ctx, width, height, sample, seed, {
          direction,
          solidFill: false,
          alpha: 1,
        });

        if (p < 1) {
          rafId = requestAnimationFrame(renderTick);
        } else {
          done();
        }
      };

      anim.finished.then(done).catch(done);
      rafId = requestAnimationFrame(renderTick);
    });

    anim.cancel();
    await vt.finished.catch(() => {});
  } catch {
    applyTheme();
  } finally {
    cancelAnimationFrame(rafId);
    canvas?.remove();
    delete document.documentElement.dataset.themeTransitioning;
  }
}
