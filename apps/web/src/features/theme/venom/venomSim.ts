import { DEFAULT_VENOM_CONFIG, VenomConfig } from './venomConfig';
import { createSeededRng, fbm2D } from './venomNoise';

export const SEGMENT_KIND_BASE = 0;
export const SEGMENT_KIND_TENDRIL = 1;
export const SEGMENT_KIND_CAPILLARY = 2;

export interface VenomSimulation {
  width: number;
  height: number;
  seed: number;
  count: number;
  gridCols: number;
  gridRows: number;
  gridCellSize: number;
  densityGrid: Uint8Array;
  firstHitTime: Float32Array;
  x0: Float32Array;
  y0: Float32Array;
  x1: Float32Array;
  y1: Float32Array;
  w0: Float32Array;
  w1: Float32Array;
  birthTime: Float32Array;
  endTime: Float32Array;
  generation: Uint8Array;
  cornerIdx: Uint8Array;
  parentId: Int32Array;
  seed0: Float32Array;
  seed1: Float32Array;
  isTip: Uint8Array;
  kind: Uint8Array;
  /** Precomputed base irregular spike vertices for corner 0 (TR) and corner 1 (BL) */
  baseSpikes: [Float32Array, Float32Array];
}

interface ActiveTip {
  x: number;
  y: number;
  heading: number;
  width: number;
  generation: number;
  corner: 0 | 1;
  parentId: number;
  t: number;
  sideFlip: 1 | -1;
  hesitateCarry: number;
  ageSteps: number;
}

const DEG2RAD = Math.PI / 180;

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function wrapAngle(a: number): number {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function buildSpikyBase(
  corner: 0 | 1,
  width: number,
  height: number,
  spikeCount: number,
  rand: () => number
): Float32Array {
  const pts = new Float32Array((spikeCount + 2) * 2);
  const isTR = corner === 0;
  const ox = isTR ? width : 0;
  const oy = isTR ? 0 : height;
  const startA = isTR ? Math.PI * 0.46 : -Math.PI * 0.54;
  const endA = isTR ? Math.PI * 1.04 : Math.PI * 0.04;

  // Origin corner vertex
  pts[0] = ox + (isTR ? 12 : -12);
  pts[1] = oy + (isTR ? -12 : 12);

  const diag = Math.hypot(width, height);
  const baseScale = clamp(diag * 0.055, 28, 72);

  for (let i = 0; i <= spikeCount; i++) {
    const u = i / spikeCount;
    const angle = startA + (endA - startA) * u + (rand() - 0.5) * 0.04;
    const isPeak = i % 2 === 1;
    const r = baseScale * (isPeak ? 1.15 + rand() * 0.85 : 0.35 + rand() * 0.25);
    pts[(i + 1) * 2] = ox + Math.cos(angle) * r;
    pts[(i + 1) * 2 + 1] = oy + Math.sin(angle) * r;
  }
  return pts;
}

/**
 * Precomputes the complete dual-corner symbiote root network into flat typed arrays.
 * Deterministic for a given `(width, height, seed, config)`.
 */
export function precomputeVenomSim(
  width: number,
  height: number,
  seed: number,
  config: VenomConfig = DEFAULT_VENOM_CONFIG,
  isMobile = false
): VenomSimulation {
  const rand = createSeededRng(seed);
  const maxSegs = isMobile ? config.maxSegmentsMobile : config.maxSegmentsDesktop;

  const cellSize = Math.max(18, config.gridCellSizePx);
  const gridCols = Math.max(1, Math.ceil(width / cellSize));
  const gridRows = Math.max(1, Math.ceil(height / cellSize));
  const totalCells = gridCols * gridRows;

  const densityGrid = new Uint8Array(totalCells);
  const firstHitTime = new Float32Array(totalCells);
  firstHitTime.fill(2.0);

  // Store nearest grown segment per grid cell for fast O(1) capillary fill spawning
  const cellSeg = new Int32Array(totalCells);
  cellSeg.fill(-1);

  const x0 = new Float32Array(maxSegs);
  const y0 = new Float32Array(maxSegs);
  const x1 = new Float32Array(maxSegs);
  const y1 = new Float32Array(maxSegs);
  const w0 = new Float32Array(maxSegs);
  const w1 = new Float32Array(maxSegs);
  const birthTime = new Float32Array(maxSegs);
  const endTime = new Float32Array(maxSegs);
  const generation = new Uint8Array(maxSegs);
  const cornerIdx = new Uint8Array(maxSegs);
  const parentId = new Int32Array(maxSegs);
  const seed0 = new Float32Array(maxSegs);
  const seed1 = new Float32Array(maxSegs);
  const isTip = new Uint8Array(maxSegs);
  const kind = new Uint8Array(maxSegs);

  let count = 0;
  const diag = Math.hypot(width, height);
  const stepBase = Math.max(14, config.stepLengthPx * clamp(diag / 1600, 0.72, 1.15));

  const stampSegmentGrid = (
    segIdx: number,
    ax: number,
    ay: number,
    bx: number,
    by: number,
    tBirth: number,
    widthPx: number
  ) => {
    const samples = 3;
    const brushRadius = widthPx >= 12 ? 1 : 0;
    for (let s = 0; s <= samples; s++) {
      const f = s / samples;
      const sx = ax + (bx - ax) * f;
      const sy = ay + (by - ay) * f;
      const gx = clamp(Math.floor(sx / cellSize), 0, gridCols - 1);
      const gy = clamp(Math.floor(sy / cellSize), 0, gridRows - 1);

      for (let dy = -brushRadius; dy <= brushRadius; dy++) {
        for (let dx = -brushRadius; dx <= brushRadius; dx++) {
          const cx = gx + dx;
          const cy = gy + dy;
          if (cx < 0 || cx >= gridCols || cy < 0 || cy >= gridRows) continue;
          const idx = cy * gridCols + cx;
          if (densityGrid[idx]! < 250) densityGrid[idx]! += 1;
          if (tBirth < firstHitTime[idx]!) {
            firstHitTime[idx] = tBirth;
            cellSeg[idx] = segIdx;
          }
        }
      }
    }
  };

  const addSegment = (
    ax: number,
    ay: number,
    bx: number,
    by: number,
    wa: number,
    wb: number,
    tStart: number,
    tEnd: number,
    gen: number,
    corner: 0 | 1,
    parent: number,
    segKind: number
  ): number => {
    if (count >= maxSegs) return -1;
    const idx = count++;
    x0[idx] = ax;
    y0[idx] = ay;
    x1[idx] = bx;
    y1[idx] = by;
    w0[idx] = wa;
    w1[idx] = wb;
    birthTime[idx] = tStart;
    endTime[idx] = Math.max(tStart + 0.005, tEnd);
    generation[idx] = gen;
    cornerIdx[idx] = corner;
    parentId[idx] = parent;
    seed0[idx] = rand() * 1000;
    seed1[idx] = rand() * 1000;
    isTip[idx] = 1;
    kind[idx] = segKind;

    if (parent >= 0 && parent < idx) {
      // Only overwrite isTip if continuing on same branch or branching doesn't erase sibling tips
      if (generation[parent] === gen) {
        isTip[parent] = 0;
      }
    }

    stampSegmentGrid(idx, ax, ay, bx, by, tStart, Math.max(wa, wb));
    return idx;
  };

  // Helper: inspect cell density ahead
  const getDensityAt = (px: number, py: number): number => {
    if (px < -40 || px > width + 40 || py < -40 || py > height + 40) return 99;
    const gx = clamp(Math.floor(px / cellSize), 0, gridCols - 1);
    const gy = clamp(Math.floor(py / cellSize), 0, gridRows - 1);
    return densityGrid[gy * gridCols + gx]!;
  };

  // Reserve ~38% of segment budget for capillary fill so zero uncovered holes remain
  const primaryBudget = Math.floor(maxSegs * 0.62);

  // Min-heap-like ordered expansion by agent timestamp `t` so early growth happens chronologically
  // and density pruning reflects realistic simultaneous progression from both corners
  const frontier: ActiveTip[] = [];
  const center = { x: width * 0.5, y: height * 0.5 };

  const leaders = Math.max(4, Math.min(12, Math.round(config.leaderCount)));
  for (let corner = 0 as 0 | 1; corner <= 1; corner = (corner + 1) as 0 | 1) {
    const isTR = corner === 0;
    const ox = isTR ? width : 0;
    const oy = isTR ? 0 : height;
    const fanStart = isTR ? Math.PI * 0.52 : -Math.PI * 0.48;
    const fanEnd = isTR ? Math.PI * 0.98 : -Math.PI * 0.02;

    for (let i = 0; i < leaders; i++) {
      const u = leaders > 1 ? i / (leaders - 1) : 0.5;
      const baseAngle = fanStart + (fanEnd - fanStart) * u + (rand() - 0.5) * 0.12;
      // Stagger start times during initial startEnd [0.02..0.14] so leaders poke out unevenly
      const stagger = 0.02 + rand() * Math.max(0.05, config.phases.startEnd - 0.03);
      const startW = config.leaderWidthPx * (0.78 + rand() * 0.4);
      frontier.push({
        x: ox + Math.cos(baseAngle) * 4,
        y: oy + Math.sin(baseAngle) * 4,
        heading: baseAngle,
        width: startW,
        generation: 0,
        corner,
        parentId: -1,
        t: stagger,
        sideFlip: i % 2 === 0 ? 1 : -1,
        hesitateCarry: 0,
        ageSteps: 0,
      });
    }
  }

  // Chronological breadth-first priority growth via earliest-time pop
  const spreadLimitT = config.phases.spreadEnd + 0.06;
  while (frontier.length > 0 && count < primaryBudget) {
    // Find earliest active tip (small frontier <= ~140 items, linear scan is < 1 microsecond)
    let bestIdx = 0;
    let bestT = frontier[0]!.t;
    for (let i = 1; i < frontier.length; i++) {
      if (frontier[i]!.t < bestT) {
        bestT = frontier[i]!.t;
        bestIdx = i;
      }
    }
    const tip = frontier[bestIdx]!;
    frontier[bestIdx] = frontier[frontier.length - 1]!;
    frontier.pop();

    if (tip.t >= spreadLimitT || tip.width < 0.8) continue;

    // 1. Heading wander via multi-octave fractal noise + bias toward opposite half / center + jagged kinks
    const nVal = fbm2D(tip.x * 0.0075, tip.y * 0.0075, seed + tip.corner * 313, 2);
    let heading = tip.heading + nVal * 0.44;

    // Mild convergence bias toward center or far corner quadrant (stronger for low generations)
    const targetX = tip.corner === 0 ? width * 0.22 : width * 0.78;
    const targetY = tip.corner === 0 ? height * 0.78 : height * 0.22;
    const toTarget = Math.atan2(
      center.y * 0.4 + targetY * 0.6 - tip.y,
      center.x * 0.4 + targetX * 0.6 - tip.x
    );
    const diff = wrapAngle(toTarget - heading);
    const biasStrength = tip.generation === 0 ? 0.14 : tip.generation <= 2 ? 0.07 : 0.025;
    heading += diff * biasStrength;

    // Sharp angular kink (20..48 deg sudden turn) so tendrils feel jagged and root-like
    if (rand() < config.kinkProbability) {
      const kinkRad =
        (config.kinkAngleMinDeg + rand() * (config.kinkAngleMaxDeg - config.kinkAngleMinDeg)) *
        DEG2RAD;
      heading += (rand() < 0.5 ? 1 : -1) * kinkRad;
    }

    // Repel away from already-dense cells by probing +/- 35deg
    const probeDist = stepBase * 1.45;
    const aheadDense = getDensityAt(
      tip.x + Math.cos(heading) * probeDist,
      tip.y + Math.sin(heading) * probeDist
    );
    if (aheadDense >= config.denseThreshold) {
      const leftDense = getDensityAt(
        tip.x + Math.cos(heading - 0.65) * probeDist,
        tip.y + Math.sin(heading - 0.65) * probeDist
      );
      const rightDense = getDensityAt(
        tip.x + Math.cos(heading + 0.65) * probeDist,
        tip.y + Math.sin(heading + 0.65) * probeDist
      );
      if (leftDense < aheadDense || rightDense < aheadDense) {
        heading += leftDense <= rightDense ? -0.58 : 0.58;
      } else if (tip.generation >= 3 && rand() < 0.55) {
        // Dense termination: leave thin sharp gap/network instead of overdrawing
        continue;
      }
    }

    // 2. Step length + Stop-and-Go uneven timing
    const genStepScale = tip.generation === 0 ? 1.18 : Math.pow(0.93, tip.generation);
    const segLen = stepBase * genStepScale * (0.76 + rand() * 0.56);
    const nx = tip.x + Math.cos(heading) * segLen;
    const ny = tip.y + Math.sin(heading) * segLen;

    // Stop-and-go pulse: alternating lunges (fast small dt) and hesitations (pause before shoot)
    const isPause = tip.ageSteps > 0 && rand() < 0.25 * config.stopGoPulseStrength;
    const pauseDelay = isPause ? (0.012 + rand() * 0.024) * config.stopGoPulseStrength : 0;
    const speedPulse = isPause
      ? 0.7 + rand() * 0.3
      : 1.05 + 0.95 * config.stopGoPulseStrength * rand();

    // Leader/parent speed scales proportionally so tendrils cross viewport and interlock by spreadEnd
    const baseDt = clamp(segLen / Math.max(500, diag * 1.65), 0.006, 0.032) / speedPulse;
    const segStart = tip.t + pauseDelay;
    const segEnd = segStart + baseDt;
    if (segStart >= spreadLimitT) continue;

    // 3. Irregular taper + width pinch/bulge
    const taper =
      tip.generation <= 2 ? config.taperRate : config.taperRate * 0.955;
    const nextWidth = Math.max(0.7, tip.width * (taper - rand() * 0.035));

    const segId = addSegment(
      tip.x,
      tip.y,
      nx,
      ny,
      tip.width,
      nextWidth,
      segStart,
      segEnd,
      tip.generation,
      tip.corner,
      tip.parentId,
      SEGMENT_KIND_TENDRIL
    );
    if (segId < 0) break;

    const outOfBounds = nx < -24 || nx > width + 24 || ny < -24 || ny > height + 24;
    if (outOfBounds) continue;

    // 4. Branching (Lateral + Tip Forking) into open lower-density space
    const canBranch =
      tip.generation < config.maxGeneration &&
      tip.width > 1.35 &&
      frontier.length < 280;

    const localDense = getDensityAt(nx, ny);
    const openSpaceFactor = localDense <= 1 ? 1.35 : localDense <= 2 ? 0.85 : 0.25;
    const earlyBonus = segEnd < 0.45 ? 1.2 : 0.75;

    // Lateral child branch emerging from parent's exact body/side at 25..70 deg
    if (
      canBranch &&
      rand() < config.branchProbability * openSpaceFactor * earlyBonus
    ) {
      const bAngleDeg =
        config.branchAngleMinDeg +
        rand() * (config.branchAngleMaxDeg - config.branchAngleMinDeg);
      const side = tip.sideFlip;
      tip.sideFlip = (side === 1 ? -1 : 1) as 1 | -1;

      const childAngle = heading + side * bAngleDeg * DEG2RAD;
      const childW = clamp(
        tip.width * (config.childWidthMin + rand() * (config.childWidthMax - config.childWidthMin)),
        1.1,
        tip.width * 0.85
      );
      // Anchor slightly along parent edge/midline so branch reads visibly growing out of parent
      const anchorT = 0.55 + rand() * 0.35;
      const bx0 = tip.x + (nx - tip.x) * anchorT + Math.cos(heading + side * Math.PI * 0.5) * tip.width * 0.18;
      const by0 = tip.y + (ny - tip.y) * anchorT + Math.sin(heading + side * Math.PI * 0.5) * tip.width * 0.18;

      frontier.push({
        x: bx0,
        y: by0,
        heading: childAngle,
        width: childW,
        generation: tip.generation + 1,
        corner: tip.corner,
        parentId: segId,
        t: segStart + (segEnd - segStart) * anchorT,
        sideFlip: side === 1 ? -1 : 1,
        hesitateCarry: 0,
        ageSteps: 0,
      });
    }

    // Tip forking (split 1 tip into 2 or 3 narrower daughter tips)
    if (
      canBranch &&
      tip.ageSteps >= 2 &&
      rand() < config.tipForkProbability * openSpaceFactor
    ) {
      const forkWays = rand() < 0.16 && tip.generation <= 2 ? 3 : 2;
      const spreadAngle = (22 + rand() * 24) * DEG2RAD;
      for (let f = 0; f < forkWays; f++) {
        const offset =
          forkWays === 2
            ? (f === 0 ? -0.55 : 0.55) * spreadAngle
            : (f - 1) * spreadAngle * 0.72;
        const forkW = clamp(nextWidth * (0.6 + rand() * 0.18), 1.0, nextWidth * 0.82);
        frontier.push({
          x: nx,
          y: ny,
          heading: heading + offset,
          width: forkW,
          generation: Math.min(config.maxGeneration, tip.generation + 1),
          corner: tip.corner,
          parentId: segId,
          t: segEnd + rand() * 0.012,
          sideFlip: f % 2 === 0 ? 1 : -1,
          hesitateCarry: 0,
          ageSteps: 0,
        });
      }
      // Original tip is replaced by its forks
      continue;
    }

    // Continue parent strand
    frontier.push({
      x: nx,
      y: ny,
      heading,
      width: nextWidth,
      generation: tip.generation,
      corner: tip.corner,
      parentId: segId,
      t: segEnd,
      sideFlip: tip.sideFlip,
      hesitateCarry: 0,
      ageSteps: tip.ageSteps + 1,
    });
  }

  // 5. Fill Phase (phases.spreadEnd -> phases.fillEnd):
  // Grow extra thin capillaries from nearest existing strands into uncovered grid cells
  // so no holes remain by fillEnd while preserving organic root-vein structure.
  const fillStart = config.phases.spreadEnd;
  const fillEnd = config.phases.fillEnd;
  const fillSpan = Math.max(0.06, fillEnd - fillStart);

  // Shuffle traversal order across grid cells so capillaries don't shoot linearly row-by-row
  const cellOrder = new Int32Array(totalCells);
  for (let i = 0; i < totalCells; i++) cellOrder[i] = i;
  for (let i = totalCells - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = cellOrder[i]!;
    cellOrder[i] = cellOrder[j]!;
    cellOrder[j] = tmp;
  }

  // Nearest existing segment fallback (fast 4-ring search + direct fallback)
  const primaryCount = count;
  const findNearestSeg = (gx: number, gy: number): number => {
    const maxRing = 4;
    for (let rad = 1; rad <= maxRing; rad++) {
      for (let dy = -rad; dy <= rad; dy++) {
        for (let dx = -rad; dx <= rad; dx++) {
          if (Math.abs(dx) !== rad && Math.abs(dy) !== rad) continue;
          const cx = gx + dx;
          const cy = gy + dy;
          if (cx < 0 || cx >= gridCols || cy < 0 || cy >= gridRows) continue;
          const s = cellSeg[cy * gridCols + cx]!;
          if (s >= 0) return s;
        }
      }
    }
    return primaryCount > 0 ? Math.floor(rand() * primaryCount) : -1;
  };

  for (let k = 0; k < totalCells && count < maxSegs - 1; k++) {
    const cIdx = cellOrder[k]!;
    if (densityGrid[cIdx]! >= 1) continue;

    const gy = Math.floor(cIdx / gridCols);
    const gx = cIdx - gy * gridCols;
    const targetX = (gx + 0.25 + rand() * 0.5) * cellSize;
    const targetY = (gy + 0.25 + rand() * 0.5) * cellSize;

    const anchorSeg = findNearestSeg(gx, gy);
    if (anchorSeg < 0) continue;

    const ax = x1[anchorSeg]!;
    const ay = y1[anchorSeg]!;
    const dist = Math.hypot(targetX - ax, targetY - ay);
    if (dist < 2) continue;

    const tBirth = clamp(
      fillStart + rand() * (fillSpan * 0.6),
      Math.max(fillStart, birthTime[anchorSeg]! + 0.015),
      fillEnd - 0.05
    );
    const tStop = Math.min(fillEnd - 0.005, tBirth + 0.04 + rand() * 0.05);
    const baseCapW = clamp(Math.max(9.0, w1[anchorSeg]! * 1.15), 8.0, 16);
    const capCorner = cornerIdx[anchorSeg]! as 0 | 1;
    const capGen = Math.min(config.maxGeneration, generation[anchorSeg]! + 1);

    if (dist > stepBase * 2.2 && count < maxSegs - 2) {
      const ang = Math.atan2(targetY - ay, targetX - ax);
      const kink = (rand() - 0.5) * 0.52;
      const midX = ax + Math.cos(ang + kink) * dist * 0.52;
      const midY = ay + Math.sin(ang + kink) * dist * 0.52;
      const tMid = (tBirth + tStop) * 0.5;

      const s1 = addSegment(
        ax,
        ay,
        midX,
        midY,
        baseCapW,
        baseCapW * 0.85,
        tBirth,
        tMid,
        capGen,
        capCorner,
        anchorSeg,
        SEGMENT_KIND_CAPILLARY
      );
      if (s1 >= 0 && count < maxSegs) {
        addSegment(
          midX,
          midY,
          targetX,
          targetY,
          baseCapW * 0.85,
          6.0,
          tMid,
          tStop,
          capGen,
          capCorner,
          s1,
          SEGMENT_KIND_CAPILLARY
        );
      }
    } else {
      addSegment(
        ax,
        ay,
        targetX,
        targetY,
        baseCapW,
        6.0,
        tBirth,
        tStop,
        capGen,
        capCorner,
        anchorSeg,
        SEGMENT_KIND_CAPILLARY
      );
    }
  }

  return {
    width,
    height,
    seed,
    count,
    gridCols,
    gridRows,
    gridCellSize: cellSize,
    densityGrid,
    firstHitTime,
    x0,
    y0,
    x1,
    y1,
    w0,
    w1,
    birthTime,
    endTime,
    generation,
    cornerIdx,
    parentId,
    seed0,
    seed1,
    isTip,
    kind,
    baseSpikes: [
      buildSpikyBase(0, width, height, config.baseSpikeCount, rand),
      buildSpikyBase(1, width, height, config.baseSpikeCount, rand),
    ],
  };
}
