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
  raysPerCorner: 64,
  /** Pre-sampled WAAPI keyframe count over [0, 1] matching the organic easing curve */
  keyframeCount: 48,
  /** Primary crawling finger tendrils launched from each corner */
  tendrilCount: 8,
  /** Secondary branching finger harmonics */
  branchHarmonic: 14,
  /** Wobble spatial frequency & amplitude for organic pulsing motion */
  wobbleFreq: 3.4,
  wobbleAmp: 0.14,
  /** Bulbous head swelling strength at the tips of advancing tendrils */
  bulbStrength: 0.12,
  /** Thick liquid band width hiding the theme seam (fraction of viewport diagonal + clamps) */
  bandFraction: 0.068,
  minBandPx: 30,
  maxBandPx: 88,
  /** Detached and rejoining viscous droplets + stretched strands ahead of each front */
  dropletsPerCorner: 16,
  /** Hairline red veins inside the thick symbiote mass */
  veinsPerCorner: 8,
  /** Palette tuning per transition direction */
  colors: {
    // Dark -> Light: white glossy symbiote taking over a dark page
    darkToLight: {
      base: '#F5F7FA',
      midTone: '#D4DCE8',
      deepShade: '#9AA6BA',
      innerRim: 'rgba(15, 23, 42, 0.22)',
      edgeDark: 'rgba(15, 23, 42, 0.42)',
      specular: 'rgba(255, 255, 255, 0.98)',
      specularSoft: 'rgba(255, 255, 255, 0.55)',
      vein: 'rgba(215, 25, 31, 0.26)',
      dropShadow: 'rgba(0, 0, 0, 0.45)',
    },
    // Light -> Dark: obsidian black glossy symbiote taking over a light page
    lightToDark: {
      base: '#07090D',
      midTone: '#111827',
      deepShade: '#030406',
      innerRim: 'rgba(96, 165, 250, 0.28)',
      edgeDark: 'rgba(0, 0, 0, 0.68)',
      specular: 'rgba(165, 205, 255, 0.62)',
      specularSoft: 'rgba(96, 165, 250, 0.24)',
      vein: 'rgba(215, 25, 31, 0.24)',
      dropShadow: 'rgba(10, 10, 16, 0.34)',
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
  reachBoost: number;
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
 * Organic 3-phase symbiote pacing calibrated to the dual-corner cover radius:
 * - t=0.25 -> ~0.22 reach
 * - t=0.50 -> ~0.50 reach (fronts collide diagonally across middle)
 * - t=0.75 -> ~0.75 reach (final top-left & bottom-right corners visibly wrapping)
 * - t=1.00 -> 1.00 reach (100% edge wrap completed cleanly)
 */
export function easeVenom(p: number): number {
  const t = Math.max(0, Math.min(1, p));
  if (t < 0.2) {
    const u = t / 0.2;
    return 0.16 * (u * u * (2.1 - 1.1 * u));
  }
  if (t < 0.8) {
    const u = (t - 0.2) / 0.6;
    const s = u * u * (3 - 2 * u);
    return 0.16 + 0.62 * s;
  }
  const u = (t - 0.8) / 0.2;
  const s = 1 - Math.pow(1 - u, 1.8);
  return 0.78 + 0.22 * s;
}

export function createVenomSeed(seedNumber = Date.now()): VenomFieldSeed {
  const rand = createRng(seedNumber);

  const makeCornerTendrils = (): CornerTendrilSpec[] => {
    const specs: CornerTendrilSpec[] = [];
    const count = VENOM_TUNABLES.tendrilCount;
    for (let i = 0; i < count; i++) {
      const even = (i + 0.5) / count;
      specs.push({
        centerU: Math.max(0.06, Math.min(0.94, even + (rand() - 0.5) * 0.08)),
        width: 0.048 + rand() * 0.036,
        reachBoost: 0.14 + rand() * 0.22,
        phaseLag: rand() * 0.12,
        surgeFreq: 2.2 + rand() * 2.2,
        swayPhase: rand() * Math.PI * 2,
      });
    }
    return specs;
  };

  const makeDroplets = (): VenomDropletSpec[] => {
    const list: VenomDropletSpec[] = [];
    for (let i = 0; i < VENOM_TUNABLES.dropletsPerCorner; i++) {
      const start = 0.06 + rand() * 0.62;
      list.push({
        u: 0.08 + rand() * 0.84,
        aheadOffset: 16 + rand() * 44,
        radius: 3.5 + rand() * 7.5,
        stretch: 1.45 + rand() * 1.4,
        phase: rand() * Math.PI * 2,
        detachWindow: [start, Math.min(0.94, start + 0.26 + rand() * 0.22)],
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
  // Exact max distance from min(dist to TR, dist to BL) inside W x H rectangle is (W^2+H^2)/(2*max(W,H))
  const exactCoverRadius =
    (width * width + height * height) / Math.max(1, 2 * Math.max(width, height));
  const maxReach = exactCoverRadius * 1.15;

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
  // Liquid wall starts moderate at corners, swells through middle collision, thins out past edges
  const bandWeight =
    progress < 0.88
      ? 0.55 + 0.45 * Math.sin(Math.min(1, progress / 0.88) * Math.PI * 0.78)
      : Math.max(0, 1 - (progress - 0.88) / 0.12);
  const clearBoost = progress > 0.88 ? ((progress - 0.88) / 0.12) * diag * 0.18 : 0;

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
      0.026 *
      Math.sin(progress * Math.PI);
    const theta = baseTheta + curlOffset;

    // Normalized tendril silhouette factor kept cleanly in [0.80, 1.30] mid-flight
    let lobe = 0.82;
    for (let k = 0; k < tendrils.length; k++) {
      const sp = tendrils[k]!;
      const localProgress = Math.max(0, (eased - sp.phaseLag * (1 - eased)) / (1 - sp.phaseLag * 0.5));
      const du = (u - sp.centerU) / sp.width;
      const gaussian = Math.exp(-(du * du));

      const pulse = 1 + VENOM_TUNABLES.bulbStrength * Math.sin(progress * sp.surgeFreq * Math.PI + sp.swayPhase);
      const branch = Math.exp(-Math.pow((u - (sp.centerU + Math.sin(progress * 5 + k) * 0.04)) / (sp.width * 0.55), 2)) * 0.14;

      lobe += (gaussian * sp.reachBoost * pulse + branch) * Math.min(1, localProgress * 1.6);
    }

    const branchRipple =
      Math.sin(u * Math.PI * VENOM_TUNABLES.branchHarmonic + cornerPhase + progress * 6.0) *
      0.045 *
      Math.sin(progress * Math.PI);
    const wobble =
      Math.sin(u * Math.PI * VENOM_TUNABLES.wobbleFreq + progress * 4.8 + cornerPhase) *
      VENOM_TUNABLES.wobbleAmp *
      Math.sin(progress * Math.PI);

    // Smoothly converge shapeFactor toward 1.08 as progress -> 1 so every ray clears the viewport edge cleanly
    const rawShape = Math.max(0.76, Math.min(1.34, lobe + branchRipple + wobble));
    const settleMix = Math.pow(progress, 2.2);
    const shapeFactor = rawShape * (1 - settleMix) + 1.08 * settleMix;

    const outerRadius = Math.max(0, eased * maxReach * shapeFactor + clearBoost);
    const localBand = baseBand * bandWeight * (0.82 + 0.36 * Math.sin(u * Math.PI * 5 + cornerPhase));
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
