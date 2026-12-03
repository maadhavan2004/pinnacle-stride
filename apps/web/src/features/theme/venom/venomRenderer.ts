import { DEFAULT_VENOM_CONFIG, VenomConfig } from './venomConfig';
import { jaggedNoise1D } from './venomNoise';
import {
  SEGMENT_KIND_CAPILLARY,
  VenomSimulation,
} from './venomSim';

export type VenomDirection = 'darkToLight' | 'lightToDark';

export interface VenomRenderOptions {
  direction: VenomDirection;
  config?: VenomConfig;
  /** Optional debug overlay showing skeleton, generation colors & occupancy grid */
  debugOverlay?: boolean;
  /** Optional global fade multiplier (default 1) */
  alpha?: number;
}

const GEN_DEBUG_COLORS = [
  '#FF3B30',
  '#FF9500',
  '#FFCC00',
  '#34C759',
  '#00C7BE',
  '#32ADE6',
  '#AF52DE',
] as const;

// Reusable scratch buffers for zero-GC-allocation segment tessellation per frame
const scratchLX = new Float32Array(5);
const scratchLY = new Float32Array(5);
const scratchRX = new Float32Array(5);
const scratchRY = new Float32Array(5);

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function appendSpikyBase(
  path: Path2D,
  pts: Float32Array,
  scale: number,
  originX: number,
  originY: number
): void {
  if (scale <= 0.01 || pts.length < 6) return;
  path.moveTo(pts[0]!, pts[1]!);
  for (let i = 2; i < pts.length; i += 2) {
    const px = originX + (pts[i]! - originX) * scale;
    const py = originY + (pts[i + 1]! - originY) * scale;
    path.lineTo(px, py);
  }
  path.closePath();
}

/**
 * Renders the branching symbiote root network using sharp straight-segment polygons,
 * high-frequency edge noise, pointed barbs, fibrous tar hairs, and wet core/specular sheen.
 * Strictly avoids blur, shadowBlur, round caps/joins, and spline smoothing.
 */
export function renderVenomRoots(
  ctx: CanvasRenderingContext2D,
  sim: VenomSimulation,
  t: number,
  options: VenomRenderOptions
): void {
  const cfg = options.config ?? DEFAULT_VENOM_CONFIG;
  const palette = cfg.colors[options.direction];
  const progress = clamp(t, 0, 1);
  const alpha = options.alpha ?? 1;

  ctx.save();
  ctx.clearRect(0, 0, sim.width, sim.height);
  if (progress <= 0.001 || alpha <= 0.005) {
    ctx.restore();
    return;
  }

  const { fillEnd, startEnd, spreadEnd, withdrawEnd } = cfg.phases;

  // Reverse-order symbiote withdrawal over [fillEnd .. withdrawEnd] with smooth easing
  const isWithdrawing = progress > fillEnd;
  const withdrawNorm = isWithdrawing
    ? clamp((progress - fillEnd) / Math.max(0.01, withdrawEnd - fillEnd), 0, 1)
    : 0;
  const wEase = withdrawNorm * withdrawNorm * (3 - 2 * withdrawNorm);
  const fadeOut = isWithdrawing
    ? 1 - clamp((withdrawNorm - 0.84) / 0.16, 0, 1)
    : 1;
  const effectiveAlpha = alpha * fadeOut * fadeOut;
  if (effectiveAlpha <= 0.005) {
    ctx.restore();
    return;
  }

  ctx.globalAlpha = effectiveAlpha;
  ctx.lineCap = 'butt';
  ctx.lineJoin = 'miter';

  // Fill thickening ramps across spreadEnd -> fillEnd, relaxing gently during withdraw so strands peel cleanly
  const fillRampRaw =
    progress <= spreadEnd
      ? 0
      : progress <= fillEnd
      ? (progress - spreadEnd) / Math.max(0.01, fillEnd - spreadEnd)
      : 1;
  const fillRamp = fillRampRaw * fillRampRaw * (3 - 2 * fillRampRaw);
  const retractRelax = isWithdrawing ? 1 - wEase * 0.62 : 1;
  // Cohesive swelling across spreadEnd -> fillEnd so roots interlock into solid coverage without shard confetti
  const swellFactor = 1 + (fillRamp * 2.2 + Math.pow(fillRamp, 1.9) * 4.8) * retractRelax;
  const barbAtten = Math.max(0, 1 - 1.25 * fillRamp);
  const noiseAtten = Math.max(0.08, 1 - 0.92 * fillRamp);

  const basePath = new Path2D();
  const corePath = new Path2D();
  const specularPath = new Path2D();
  const tipPath = new Path2D();
  const veinPath = new Path2D();
  const filamentPath = new Path2D();

  // 1. Irregular spiky corner base masses + eased flood surge closing 100% of gaps before fillEnd
  const diag = Math.hypot(sim.width, sim.height);
  const floodStart = spreadEnd + (fillEnd - spreadEnd) * 0.4;
  const floodRaw = clamp((progress - floodStart) / Math.max(0.02, fillEnd - floodStart), 0, 1);
  const floodEase = floodRaw * floodRaw * (3 - 2 * floodRaw);
  const floodMul = isWithdrawing
    ? Math.max(0, 1 - Math.pow(wEase, 0.52) * 1.45) * (diag / 28)
    : floodEase * (diag / 28);

  const baseGrow = clamp(progress / Math.max(0.02, startEnd), 0, 1);
  const baseScale = isWithdrawing
    ? Math.max(0, 1 - Math.pow(wEase, 1.45)) * 1.35 + floodMul
    : Math.pow(baseGrow, 0.75) * (1 + fillRamp * 0.9) + floodMul;
  appendSpikyBase(basePath, sim.baseSpikes[0], baseScale, sim.width, 0);
  appendSpikyBase(basePath, sim.baseSpikes[1], baseScale, 0, sim.height);

  const wavelength = Math.max(2.5, cfg.edgeNoiseWavelengthPx);
  const noiseAmp = cfg.edgeNoiseAmp;
  const pinchStr = cfg.pinchStrength;

  // 2. Build sharp jagged root polygons batched into Path2D layers
  for (let i = 0; i < sim.count; i++) {
    const bTime = sim.birthTime[i]!;
    if (bTime > progress) continue;

    // During withdraw (fillEnd -> 1.0), slide a continuous per-generation playback cursor backward
    // so every branch unzips smoothly from tip -> root with zero detached floating segments.
    const cursorT = isWithdrawing
      ? fillEnd * (1 - clamp(wEase * (1 + sim.generation[i]! * 0.085), 0, 1))
      : progress;
    if (bTime > cursorT) continue;

    const activeSpan = clamp(
      (cursorT - bTime) / Math.max(0.004, sim.endTime[i]! - bTime),
      0,
      1
    );
    const widthRetractScale = isWithdrawing ? Math.max(0.25, 1 - wEase * 0.55) : 1;

    if (activeSpan <= 0.02) continue;

    const ax = sim.x0[i]!;
    const ay = sim.y0[i]!;
    const bxFull = sim.x1[i]!;
    const byFull = sim.y1[i]!;
    const bx = ax + (bxFull - ax) * activeSpan;
    const by = ay + (byFull - ay) * activeSpan;

    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.hypot(dx, dy);
    if (len < 0.8) continue;

    const ux = dx / len;
    const uy = dy / len;
    const nx = -uy;
    const ny = ux;

    const isCap = sim.kind[i] === SEGMENT_KIND_CAPILLARY;
    const localSwell = isCap
      ? 1 + fillRamp * 1.35 + Math.pow(fillRamp, 1.8) * 1.5
      : swellFactor;

    const wa = sim.w0[i]! * localSwell * widthRetractScale;
    const isLeadingTip =
      activeSpan < 0.99 || sim.isTip[i] === 1 || cursorT < sim.firstChildBirth[i]!;
    const wbRaw = isLeadingTip ? 0.0 : sim.w1[i]! * localSwell * widthRetractScale;

    // Tiny backward root overlap eliminates miter/kink pinches on thick bends
    const jointBack = wa >= 3.2 ? Math.min(len * 0.28, wa * 0.28) : 0;
    const segAx = ax - ux * jointBack;
    const segAy = ay - uy * jointBack;
    const segDx = bx - segAx;
    const segDy = by - segAy;

    const s0 = sim.seed0[i]!;
    const s1 = sim.seed1[i]!;

    // Thin filaments/capillaries use a fast single quad; thicker roots keep jagged micro-serrations
    const steps = wa < 3.0 || len < 10 ? 1 : len > 16 ? 3 : 2;
    const leftX = scratchLX;
    const leftY = scratchLY;
    const rightX = scratchRX;
    const rightY = scratchRY;

    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      const px = segAx + segDx * f;
      const py = segAy + segDy * f;
      const baseW = wa + (wbRaw - wa) * f;

      // Irregular pinch/bulge along body (clamped so opposite sides never cross & self-intersect)
      const pinch = clamp(
        1 + pinchStr * (1 - 0.5 * fillRamp) * jaggedNoise1D(f * 3.2 + s0 * 0.05, Math.floor(s0)),
        0.55,
        1.45
      );
      const wHalf = Math.max(0, baseW * pinch * 0.5);

      const nPos = (f * len) / wavelength;
      const jL =
        f === 0 || (isLeadingTip && k === steps)
          ? 0
          : clamp(
              jaggedNoise1D(nPos + s0, 101) * wHalf * noiseAmp * 1.65 * noiseAtten,
              -wHalf * 0.42,
              wHalf * 0.72
            );
      const jR =
        f === 0 || (isLeadingTip && k === steps)
          ? 0
          : clamp(
              jaggedNoise1D(nPos + s1, 211) * wHalf * noiseAmp * 1.65 * noiseAtten,
              -wHalf * 0.42,
              wHalf * 0.72
            );

      const radL = Math.max(0, wHalf + jL);
      const radR = Math.max(0, wHalf + jR);

      leftX[k] = px + nx * radL;
      leftY[k] = py + ny * radL;
      rightX[k] = px - nx * radR;
      rightY[k] = py - ny * radR;
    }

    // Main jagged ribbon polygon with pointed edge barbs
    basePath.moveTo(leftX[0]!, leftY[0]!);
    for (let k = 1; k <= steps; k++) {
      basePath.lineTo(leftX[k]!, leftY[k]!);
      // Pointed barb spike on left edge (attenuates during fill so strands fuse cleanly)
      if (
        k < steps &&
        !isWithdrawing &&
        barbAtten > 0.12 &&
        wa > 2.6 &&
        ((Math.floor(s0 + k * 7) % 100) / 100) < cfg.barbDensity * 0.45
      ) {
        const barbLen = Math.min(
          len * 0.42,
          12,
          wa * cfg.barbLengthMul * barbAtten * (0.45 + ((s1 * k) % 1) * 0.65)
        );
        const mx = (leftX[k]! + leftX[k - 1]!) * 0.5;
        const my = (leftY[k]! + leftY[k - 1]!) * 0.5;
        const tipBx = mx + (nx * 0.85 - ux * 0.52) * barbLen;
        const tipBy = my + (ny * 0.85 - uy * 0.52) * barbLen;
        basePath.lineTo(tipBx, tipBy);
        basePath.lineTo(leftX[k]!, leftY[k]!);
      }
    }
    for (let k = steps; k >= 0; k--) {
      basePath.lineTo(rightX[k]!, rightY[k]!);
      if (
        k > 0 &&
        k < steps &&
        !isWithdrawing &&
        barbAtten > 0.12 &&
        wa > 2.6 &&
        ((Math.floor(s1 + k * 11) % 100) / 100) < cfg.barbDensity * 0.45
      ) {
        const barbLen = Math.min(
          len * 0.42,
          12,
          wa * cfg.barbLengthMul * barbAtten * (0.45 + ((s0 * k) % 1) * 0.65)
        );
        const mx = (rightX[k]! + rightX[k - 1]!) * 0.5;
        const my = (rightY[k]! + rightY[k - 1]!) * 0.5;
        const tipBx = mx + (-nx * 0.85 - ux * 0.52) * barbLen;
        const tipBy = my + (-ny * 0.85 - uy * 0.52) * barbLen;
        basePath.lineTo(tipBx, tipBy);
        basePath.lineTo(rightX[k]!, rightY[k]!);
      }
    }
    basePath.closePath();

    // Inner core spine shading on medium/thick trunks
    if (wa >= 3.2 && !isCap) {
      const cHalfA = wa * 0.22;
      const cHalfB = wbRaw * 0.22;
      corePath.moveTo(ax + nx * cHalfA, ay + ny * cHalfA);
      corePath.lineTo(bx + nx * cHalfB, by + ny * cHalfB);
      corePath.lineTo(bx - nx * cHalfB, by - ny * cHalfB);
      corePath.lineTo(ax - nx * cHalfA, ay - ny * cHalfA);
      corePath.closePath();
    }

    // Wet upper-left offset specular highlight strip on thick roots
    if (wa >= 4.2 && cfg.highlightStrength > 0.05 && !isWithdrawing) {
      // Offset toward (-0.707, -0.707) light direction projected onto normal
      const sideSign = -nx - ny >= 0 ? 1 : -1;
      const offA = wa * 0.26 * sideSign;
      const offB = wbRaw * 0.24 * sideSign;
      const sHalfA = Math.max(0.6, wa * 0.09);
      const sHalfB = Math.max(0.2, wbRaw * 0.07);
      const sx0 = ax + nx * offA;
      const sy0 = ay + ny * offA;
      const sx1 = bx + nx * offB;
      const sy1 = by + ny * offB;

      specularPath.moveTo(sx0 + nx * sHalfA, sy0 + ny * sHalfA);
      specularPath.lineTo(sx1 + nx * sHalfB, sy1 + ny * sHalfB);
      specularPath.lineTo(sx1 - nx * sHalfB, sy1 - ny * sHalfB);
      specularPath.lineTo(sx0 - nx * sHalfA, sy0 - ny * sHalfA);
      specularPath.closePath();
    }

    // Bright wet leading tip spearpoint
    if (activeSpan < 0.99 && !isWithdrawing && len > 6) {
      const tipBack = Math.min(len * 0.45, 11);
      const tw = Math.max(0.8, wa * 0.22);
      const tx0 = bx - ux * tipBack;
      const ty0 = by - uy * tipBack;
      tipPath.moveTo(tx0 + nx * tw, ty0 + ny * tw);
      tipPath.lineTo(bx, by);
      tipPath.lineTo(tx0 - nx * tw, ty0 - ny * tw);
      tipPath.closePath();
    }

    // Subtle crimson internal hairline veins on select primary trunks
    if (sim.generation[i]! <= 2 && ((Math.floor(s0) % 10) < 3) && !isWithdrawing) {
      veinPath.moveTo(ax + nx * wa * 0.08, ay + ny * wa * 0.08);
      veinPath.lineTo(
        (ax + bx) * 0.5 - nx * wa * 0.1,
        (ay + by) * 0.5 - ny * wa * 0.1
      );
      veinPath.lineTo(bx, by);
    }

    // Frayed fibrous filaments (0.5..1.5px jagged tar hairs) + tiny detached tip specks
    if (!isWithdrawing && ((Math.floor(s1 * 13) % 100) / 100) < cfg.filamentDensity * 0.48) {
      const fLen =
        cfg.filamentMinPx + ((s0 % 1) * (cfg.filamentMaxPx - cfg.filamentMinPx));
      const fSide = (Math.floor(s0) % 2 === 0 ? 1 : -1) * (0.28 + ((s1 % 1) * 0.55));
      const cosF = Math.cos(fSide);
      const sinF = Math.sin(fSide);
      const fxDir = ux * cosF - uy * sinF;
      const fyDir = ux * sinF + uy * cosF;
      const fx0 = ax + dx * 0.65;
      const fy0 = ay + dy * 0.65;
      const fxMid = fx0 + fxDir * fLen * 0.55 + nx * (s0 % 3 - 1.5);
      const fyMid = fy0 + fyDir * fLen * 0.55 + ny * (s0 % 3 - 1.5);
      const fx1 = fx0 + fxDir * fLen;
      const fy1 = fy0 + fyDir * fLen;

      filamentPath.moveTo(fx0, fy0);
      filamentPath.lineTo(fxMid, fyMid);
      filamentPath.lineTo(fx1, fy1);

      // Tiny angular speck just ahead of leading tips during spread only
      if (isLeadingTip && fillRamp < 0.15 && ((Math.floor(s0) % 5) === 0)) {
        const spDist = 4 + (s1 % 9);
        const sx = bx + ux * spDist;
        const sy = by + uy * spDist;
        basePath.moveTo(sx + ux * 3.5, sy + uy * 3.5);
        basePath.lineTo(sx - ux * 1.5 + nx * 1.4, sy - uy * 1.5 + ny * 1.4);
        basePath.lineTo(sx - ux * 1.5 - nx * 1.4, sy - uy * 1.5 - ny * 1.4);
        basePath.closePath();
      }
    }
  }

  // 3. Flush batched sharp Path2D layers (strictly zero blur, zero round joins)
  ctx.fillStyle = palette.base;
  ctx.fill(basePath, 'nonzero');

  ctx.fillStyle = palette.core;
  ctx.fill(corePath, 'nonzero');

  if (cfg.highlightStrength > 0.01) {
    ctx.save();
    ctx.globalAlpha = effectiveAlpha * cfg.highlightStrength;
    ctx.fillStyle = palette.specular;
    ctx.fill(specularPath, 'nonzero');
    ctx.fillStyle = palette.tipSheen;
    ctx.fill(tipPath, 'nonzero');
    ctx.restore();
  }

  ctx.strokeStyle = palette.vein;
  ctx.lineWidth = 0.9;
  ctx.stroke(veinPath);

  ctx.strokeStyle = palette.filament;
  ctx.lineWidth = 0.95;
  ctx.stroke(filamentPath);

  // Optional dev inspection overlay: occupancy grid + generation skeleton
  if (options.debugOverlay) {
    renderDebugOverlay(ctx, sim, progress);
  }

  ctx.restore();
}

function renderDebugOverlay(
  ctx: CanvasRenderingContext2D,
  sim: VenomSimulation,
  progress: number
): void {
  const cs = sim.gridCellSize;
  ctx.save();
  ctx.lineWidth = 0.75;
  for (let r = 0; r < sim.gridRows; r++) {
    for (let c = 0; c < sim.gridCols; c++) {
      const idx = r * sim.gridCols + c;
      const d = sim.densityGrid[idx]!;
      const hit = sim.firstHitTime[idx]! <= progress;
      ctx.strokeStyle = hit ? 'rgba(16, 185, 129, 0.22)' : 'rgba(239, 68, 68, 0.14)';
      ctx.strokeRect(c * cs, r * cs, cs, cs);
      if (d > 0 && hit) {
        ctx.fillStyle = `rgba(16, 185, 129, ${Math.min(0.28, d * 0.06)})`;
        ctx.fillRect(c * cs, r * cs, cs, cs);
      }
    }
  }

  ctx.lineWidth = 1.3;
  for (let i = 0; i < sim.count; i++) {
    if (sim.birthTime[i]! > progress) continue;
    const gen = Math.min(GEN_DEBUG_COLORS.length - 1, sim.generation[i]!);
    ctx.strokeStyle = GEN_DEBUG_COLORS[gen]!;
    ctx.beginPath();
    ctx.moveTo(sim.x0[i]!, sim.y0[i]!);
    ctx.lineTo(sim.x1[i]!, sim.y1[i]!);
    ctx.stroke();
  }
  ctx.restore();
}
