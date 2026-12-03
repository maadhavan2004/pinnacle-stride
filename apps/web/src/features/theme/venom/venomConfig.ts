/**
 * Venom / Symbiote Root Transition Configuration
 * ----------------------------------------------
 * Central commented tunables controlling simulation pacing, root branching,
 * jagged edge roughness, fibrous filaments, wet-tar shaders, and conversion timings.
 */

export interface VenomPalette {
  /** Base tar/symbiote ribbon fill */
  base: string;
  /** Deeper core spine shading inside each strand */
  core: string;
  /** Crisp thin specular highlight offset toward upper-left */
  specular: string;
  /** Brighter leading-tip sheen */
  tipSheen: string;
  /** Hairline red vein highlight */
  vein: string;
  /** Frayed fibrous tar threads */
  filament: string;
}

export interface VenomConfig {
  /** Total transition duration on desktop (>= 768px), ms */
  desktopDurationMs: number;
  /** Total transition duration on mobile (< 768px), ms */
  mobileDurationMs: number;
  /** Cap canvas backing devicePixelRatio for high-DPI frame budget stability */
  dprCap: number;
  /** Soft cap for total segments on desktop / mobile */
  maxSegmentsDesktop: number;
  maxSegmentsMobile: number;
  /** Leader root tendrils spawned per corner origin (6..9) */
  leaderCount: number;
  /** Base irregular corner spike prongs before leaders diverge */
  baseSpikeCount: number;
  /** Base leader starting width in px */
  leaderWidthPx: number;
  /** Segment step length in px (shorter = finer kinks) */
  stepLengthPx: number;
  /** Maximum branching hierarchy depth (0 = leader, up to 6) */
  maxGeneration: number;
  /** Base probability of spawning a lateral child branch per step */
  branchProbability: number;
  /** Probability of a tip splitting into 2 (rarely 3) forks */
  tipForkProbability: number;
  /** Lateral branch angle range from parent direction (degrees) */
  branchAngleMinDeg: number;
  branchAngleMaxDeg: number;
  /** Sharp angular kink probability & turn magnitude range (degrees) */
  kinkProbability: number;
  kinkAngleMinDeg: number;
  kinkAngleMaxDeg: number;
  /** Child width multiplier range relative to parent width */
  childWidthMin: number;
  childWidthMax: number;
  /** Per-segment width taper ratio toward terminal tip */
  taperRate: number;
  /** High-frequency jagged edge noise amplitude (fraction of local width) & wavelength (px) */
  edgeNoiseAmp: number;
  edgeNoiseWavelengthPx: number;
  /** Frequency & size of pointed edge barbs / thorns */
  barbDensity: number;
  barbLengthMul: number;
  /** Fibrous tar hair-filament density (0..1) and length range (px) */
  filamentDensity: number;
  filamentMinPx: number;
  filamentMaxPx: number;
  /** Irregular pinch/bulge strength along strands (0..0.4) */
  pinchStrength: number;
  /** Stop-and-go pulse contrast (0 = steady, 1 = dramatic lunge/hesitate) */
  stopGoPulseStrength: number;
  /** Specular sheen opacity strength (0..1) */
  highlightStrength: number;
  /** Coarse occupancy grid cell size in px (20..28) */
  gridCellSizePx: number;
  /** Max local strand hits per cell before branching slows / avoids */
  denseThreshold: number;
  /** Timeline phase markers (0..1) */
  phases: {
    startEnd: number;      // 0.00 -> 0.15: base pulses & leaders poke out
    spreadEnd: number;     // 0.15 -> 0.65: rapid branching crawl & interlock
    fillEnd: number;       // 0.65 -> 0.88: capillaries & thickening close gaps
    withdrawEnd: number;   // 0.88 -> 1.00: symbiote snaps/soaks back toward corners
  };
  /** Max SVG clip-path vertex budget per frame during View Transition reveal */
  clipVertexBudget: number;
  colors: {
    darkToLight: VenomPalette;
    lightToDark: VenomPalette;
  };
}

export const DEFAULT_VENOM_CONFIG: VenomConfig = {
  desktopDurationMs: 2800,
  mobileDurationMs: 2000,
  dprCap: 1.5,
  maxSegmentsDesktop: 3600,
  maxSegmentsMobile: 2000,
  leaderCount: 8,
  baseSpikeCount: 16,
  leaderWidthPx: 30,
  stepLengthPx: 24,
  maxGeneration: 6,
  branchProbability: 0.38,
  tipForkProbability: 0.16,
  branchAngleMinDeg: 28,
  branchAngleMaxDeg: 68,
  kinkProbability: 0.2,
  kinkAngleMinDeg: 20,
  kinkAngleMaxDeg: 48,
  childWidthMin: 0.58,
  childWidthMax: 0.78,
  taperRate: 0.935,
  edgeNoiseAmp: 0.2,
  edgeNoiseWavelengthPx: 6,
  barbDensity: 0.58,
  barbLengthMul: 0.78,
  filamentDensity: 0.68,
  filamentMinPx: 7,
  filamentMaxPx: 24,
  pinchStrength: 0.22,
  stopGoPulseStrength: 0.78,
  highlightStrength: 0.85,
  gridCellSizePx: 24,
  denseThreshold: 4,
  phases: {
    startEnd: 0.15,
    spreadEnd: 0.65,
    fillEnd: 0.88,
    withdrawEnd: 1.0,
  },
  clipVertexBudget: 2200,
  colors: {
    // Dark -> Light: glossy off-white tar roots with cool slate core & crisp white highlight
    darkToLight: {
      base: '#F7F7F8',
      core: '#C4CBD6',
      specular: 'rgba(255, 255, 255, 0.96)',
      tipSheen: '#FFFFFF',
      vein: 'rgba(215, 25, 31, 0.34)',
      filament: '#EBEEF3',
    },
    // Light -> Dark: pitch obsidian black tar roots with cool steel-blue rim glint
    lightToDark: {
      base: '#060609',
      core: '#020203',
      specular: 'rgba(130, 165, 215, 0.42)',
      tipSheen: '#1E293B',
      vein: 'rgba(215, 25, 31, 0.32)',
      filament: '#0B0C10',
    },
  },
};
