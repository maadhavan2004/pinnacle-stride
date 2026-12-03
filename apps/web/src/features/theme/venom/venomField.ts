/**
 * Procedural Dual-Corner Venom / Symbiote Field
 * --------------------------------------------
 * Generates synchronized outer liquid tendrils + inner reveal clip polygons
 * crawling inward from the top-right (W, 0) and bottom-left (0, H) corners.
 *
 * Tunables are centralized below so motion feel, tendril count, branching,
 * liquid thickness, and specular highlights can be adjusted without rewriting logic.
 */

export const VENOM_TUNABLES = {
  /** Total transition duration on desktop (>= 768px), in milliseconds */
  desktopDurationMs: 2200,
  /** Total transition duration on mobile (< 768px), in milliseconds */
  mobileDurationMs: 1600,
  /** Maximum canvas backing DPR to stay smooth during high-density transitions */
  dprCap: 1.5,
  /** Polar sample rays per corner — kept constant across t so SVG path() interpolates smoothly */
  raysPerCorner: 56,
  /** Pre-sampled WAAPI keyframe count over [0, 1] matching the organic easing curve */
  keyframeCount: 42,
  /** Primary crawling finger tendrils launched from each corner */
  tendrilCount: 7,
  /** Secondary branching finger harmonics */
  branchHarmonic: 13,
  /** Wobble spatial frequency & amplitude for organic pulsing motion */
  wobbleFreq: 3.6,
  wobbleAmp: 0.22,
  /** Bulbous head swelling strength at the tips of advancing tendrils */
  bulbStrength: 0.16,
  /** Thick liquid band width hiding the theme seam (in fraction of viewport diagonal + clamps) */
  bandFraction: 0.095,
  minBandPx: 32,
  maxBandPx: 112,
  /** Detached and rejoining viscous droplets + stretched strands ahead of each front */
  dropletsPerCorner: 14,
  /** Hairline red veins inside the thick symbiote mass */
  veinsPerCorner: 7,
  /** Palette tuning per transition direction */
  colors: {
    // Dark -> Light: white glossy symbiote taking over a dark page
    darkToLight: {
      base: '#F8F9FB',
      midTone: '#DFE4EC',
      deepShade: '#98A4B8',
      edgeDark: 'rgba(15, 23, 42, 0.38)',
      specular: 'rgba(255, 255, 255, 0.96)',
      specularSoft: 'rgba(255, 255, 255, 0.45)',
      vein: 'rgba(215, 25, 31, 0.22)',
      dropShadow: 'rgba(0, 0, 0, 0.42)',
    },
    // Light -> Dark: obsidian black glossy symbiote taking over a light page
    lightToDark: {
      base: '#080A0E',
      midTone: '#111622',
      deepShade: '#030406',
      edgeDark: 'rgba(0, 0, 0, 0.65)',
      specular: 'rgba(165, 200, 255, 0.52)',
      specularSoft: 'rgba(120, 165, 255, 0.2)',
      vein: 'rgba(215, 25, 31, 0.2)',
      dropShadow: 'rgba(10, 10, 14, 0.32)',
    },
  },
} as const;

export interface Point2D {
  x: number;
  y: number;
}

export interface CornerTendrilSpec {
  centerU: number;
  width: number;
  reachMul: number;
  phaseLag: number;
  surgeFreq: number;
  swayPhase: number;
}

export interface VenomDropletSpec {
  u: number;
  aheadOffset: number;
  radius: number;
  stretch: number;
  phase: number;
  detachWindow: [number, number];
}

export interface VenomFieldSeed {
  corners: [CornerTendrilSpec[], CornerTendrilSpec[]];
  droplets: [VenomDropletSpec[], VenomDropletSpec[]];
  phaseOffsets: [number, number];
}

export interface CornerGeometry {
  origin: Point2D;
  anchor: Point2D;
  outerPoints: Point2D[];
  clipPoints: Point2D[];
  outerRadii: number[];
  thetas: number[];
}

export interface VenomFrameSample {
  progress: number;
  eased: number;
  corners: [CornerGeometry, CornerGeometry];
  clipPathSvg: string;
}

function createRng(seed: number): () => number {
  let state = seed >>> 0 || 1337;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/**
 * Organic 3-phase symbiote pacing:
 * - Slow grab [0.00..0.20]: fingers probe out of corners
 * - Surging spread [0.20..0.78]: rapid engulfing reach across center
 * - Viscous settle [0.78..1.00]: thick merging waves finish clearing edges
 */
export function easeVenom(p: number): number {
  const t = Math.max(0, Math.min(1, p));
  if (t < 0.2) {
    const u = t / 0.2;
    return 0.11 * (u * u * (2.2 - 1.2 * u));
  }
  if (t < 0.78) {
    const u = (t - 0.2) / 0.58;
    const s = u * u * (3 - 2 * u);
    return 0.11 + 0.72 * Math.pow(s, 0.92);
  }
  const u = (t - 0.78) / 0.22;
  const s = 1 - Math.pow(1 - u, 2.2);
  return 0.83 + 0.17 * s;
}

export function createVenomSeed(seedNumber = Date.now()): VenomFieldSeed {
  const rand = createRng(seedNumber);

  const makeCornerTendrils = (): CornerTendrilSpec[] => {
    const specs: CornerTendrilSpec[] = [];
    const count = VENOM_TUNABLES.tendrilCount;
    for (let i = 0; i < count; i++) {
      const even = (i + 0.5) / count;
      specs.push({
        centerU: Math.max(0.05, Math.min(0.95, even + (rand() - 0.5) * 0.1)),
        width: 0.055 + rand() * 0.045,
        reachMul: 1.06 + rand() * 0.42,
        phaseLag: rand() * 0.14,
        surgeFreq: 2.2 + rand() * 2.4,
        swayPhase: rand() * Math.PI * 2,
      });
    }
    return specs;
  };

  const makeDroplets = (): VenomDropletSpec[] => {
    const list: VenomDropletSpec[] = [];
    for (let i = 0; i < VENOM_TUNABLES.dropletsPerCorner; i++) {
      const start = 0.08 + rand() * 0.55;
      list.push({
        u: 0.08 + rand() * 0.84,
        aheadOffset: 16 + rand() * 44,
        radius: 3.5 + rand() * 7.5,
        stretch: 1.4 + rand() * 1.4,
        phase: rand() * Math.PI * 2,
        detachWindow: [start, Math.min(0.9, start + 0.28 + rand() * 0.22)],
      });
    }
    return list;
  };

  return {
    corners: [makeCornerTendrils(), makeCornerTendrils()],
    droplets: [makeDroplets(), makeDroplets()],
    phaseOffsets: [rand() * Math.PI * 2, rand() * Math.PI * 2],
  };
}

function buildCornerGeometry(
  cornerIdx: 0 | 1,
  progress: number,
  eased: number,
  width: number,
  height: number,
  seed: VenomFieldSeed
): CornerGeometry {
  const rays = VENOM_TUNABLES.raysPerCorner;
  const diag = Math.hypot(width, height);
  // Expand beyond full diagonal so both corner polygons overlap completely past edges at t = 1
  const maxReach = diag * 1.18;

  const isTopRight = cornerIdx === 0;
  const origin: Point2D = isTopRight ? { x: width, y: 0 } : { x: 0, y: height };
  const anchor: Point2D = isTopRight
    ? { x: width + 48, y: -48 }
    : { x: -48, y: height + 48 };

  // Both angle sweeps advance CLOCKWISE in screen coordinates (+x right, +y down)
  // so multi-subpath SVG path() union obeys nonzero winding without center cutouts
  const startTheta = isTopRight ? Math.PI * 0.44 : -Math.PI * 0.56;
  const endTheta = isTopRight ? Math.PI * 1.06 : Math.PI * 0.06;

  const baseBand = Math.max(
    VENOM_TUNABLES.minBandPx,
    Math.min(VENOM_TUNABLES.maxBandPx, diag * VENOM_TUNABLES.bandFraction)
  );
  // Liquid wall starts thinner when first entering, thickens across spread, then clears edge at end
  const bandWeight =
    progress < 0.86
      ? 0.45 + 0.55 * Math.sin(Math.min(1, progress / 0.86) * Math.PI * 0.72)
      : Math.max(0, 1 - (progress - 0.86) / 0.14);
  const clearBoost = progress > 0.86 ? ((progress - 0.86) / 0.14) * diag * 0.32 : 0;

  const tendrils = seed.corners[cornerIdx];
  const cornerPhase = seed.phaseOffsets[cornerIdx];

  const outerPoints: Point2D[] = [];
  const clipPoints: Point2D[] = [];
  const outerRadii: number[] = [];
  const thetas: number[] = [];

  for (let i = 0; i <= rays; i++) {
    const u = i / rays;
    const baseTheta = startTheta + (endTheta - startTheta) * u;

    // Slight organic angular curl so fingers curve diagonally as they lunge inward
    const curlOffset =
      Math.sin(u * Math.PI * 4 + cornerPhase + progress * 3.1) *
      0.032 *
      Math.sin(progress * Math.PI);
    const theta = baseTheta + curlOffset;

    // Combine crawling primary tendrils, secondary branching fingers, and bulbous tip swell
    let lobe = 0.68;
    for (let k = 0; k < tendrils.length; k++) {
      const sp = tendrils[k]!;
      const localProgress = Math.max(0, (eased - sp.phaseLag * (1 - eased)) / (1 - sp.phaseLag * 0.5));
      const du = (u - sp.centerU) / sp.width;
      const gaussian = Math.exp(-(du * du));

      // Bulbous swelling near tendril tips mid-flight
      const pulse = 1 + VENOM_TUNABLES.bulbStrength * Math.sin(progress * sp.surgeFreq * Math.PI + sp.swayPhase);
      const branch = Math.exp(-Math.pow((u - (sp.centerU + Math.sin(progress * 5 + k) * 0.045)) / (sp.width * 0.52), 2)) * 0.22;

      lobe += (gaussian * (sp.reachMul - 0.68) * pulse + branch) * Math.min(1, localProgress * 1.4);
    }

    // Fine branching ripples along the goo front
    const branchRipple =
      Math.sin(u * Math.PI * VENOM_TUNABLES.branchHarmonic + cornerPhase + progress * 6.2) *
      0.065 *
      Math.sin(progress * Math.PI);
    const wobble =
      Math.sin(u * Math.PI * VENOM_TUNABLES.wobbleFreq + progress * 5.0 + cornerPhase) *
      VENOM_TUNABLES.wobbleAmp *
      Math.sin(progress * Math.PI);

    // Taper extra tendril reach back to 1.0 right at the finish so clip finishes evenly outside screen
    const finishTighten = 1 - Math.pow(progress, 3) * 0.25;
    const shapeFactor = Math.max(0.45, 1 + (lobe + branchRipple + wobble - 1) * finishTighten);

    // Corner boost near the diagonal 45deg center (u ~ 0.5) so two corners meet dramatically
    const centerBias = 1 + 0.14 * Math.sin(u * Math.PI) * Math.sin(progress * Math.PI);

    const outerRadius = Math.max(0, eased * maxReach * shapeFactor * centerBias + clearBoost);
    const localBand = baseBand * bandWeight * (0.78 + 0.44 * Math.sin(u * Math.PI * 5 + cornerPhase));
    const clipRadius = Math.max(0, outerRadius - localBand);

    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);

    outerPoints.push({
      x: origin.x + cosT * outerRadius,
      y: origin.y + sinT * outerRadius,
    });
    clipPoints.push({
      x: origin.x + cosT * clipRadius,
      y: origin.y + sinT * clipRadius,
    });
    outerRadii.push(outerRadius);
    thetas.push(theta);
  }

  return { origin, anchor, outerPoints, clipPoints, outerRadii, thetas };
}

function cornerToSvgSubpath(corner: CornerGeometry): string {
  const { anchor, clipPoints } = corner;
  const parts: string[] = [`M ${anchor.x.toFixed(1)} ${anchor.y.toFixed(1)}`];
  for (let i = 0; i < clipPoints.length; i++) {
    const pt = clipPoints[i]!;
    parts.push(`L ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`);
  }
  parts.push('Z');
  return parts.join(' ');
}

export function sampleVenomField(
  progress: number,
  width: number,
  height: number,
  seed: VenomFieldSeed
): VenomFrameSample {
  const clamped = Math.max(0, Math.min(1, progress));
  const eased = easeVenom(clamped);

  const c0 = buildCornerGeometry(0, clamped, eased, width, height, seed);
  const c1 = buildCornerGeometry(1, clamped, eased, width, height, seed);

  const clipPathSvg = `${cornerToSvgSubpath(c0)} ${cornerToSvgSubpath(c1)}`;

  return {
    progress: clamped,
    eased,
    corners: [c0, c1],
    clipPathSvg,
  };
}

/**
 * Generates constant-topology clip-path keyframes for Web Animations API interpolation
 * on `::view-transition-new(root)`.
 */
export function buildVenomKeyframes(
  width: number,
  height: number,
  seed: VenomFieldSeed
): Keyframe[] {
  const steps = VENOM_TUNABLES.keyframeCount;
  const keyframes: Keyframe[] = [];

  for (let k = 0; k <= steps; k++) {
    const p = k / steps;
    const sample = sampleVenomField(p, width, height, seed);
    keyframes.push({
      offset: p,
      clipPath: `path('${sample.clipPathSvg}')`,
    });
  }

  return keyframes;
}
