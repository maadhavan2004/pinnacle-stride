import { DEFAULT_VENOM_CONFIG, VenomConfig } from './venomConfig';
import { VenomSimulation } from './venomSim';

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

/**
 * Builds an SVG `path(nonzero, "...")` reveal boundary directly from the active
 * branching root geometry + age-driven jagged infection halos.
 * Keeps vertex count strictly within `cfg.clipVertexBudget` (<= ~2200) and stays
 * inside/behind the drawn venom strands so no exposed seam appears.
 */
export function buildRootRevealClipPath(
  sim: VenomSimulation,
  t: number,
  cfg: VenomConfig = DEFAULT_VENOM_CONFIG
): string {
  const { fillEnd, spreadEnd, startEnd } = cfg.phases;
  if (t >= fillEnd - 0.008) {
    return 'none';
  }
  if (t <= 0.025) {
    return "path('M 0 0 Z')";
  }

  const parts: string[] = [];
  let verts = 0;
  const maxVerts = Math.max(400, cfg.clipVertexBudget);

  // 1. Irregular spiky corner anchors inset slightly inside drawn baseSpikes + flood surge
  const baseGrow = clamp((t - 0.015) / Math.max(0.02, startEnd), 0, 1);
  if (baseGrow > 0.02) {
    const diag = Math.hypot(sim.width, sim.height);
    const floodStart = spreadEnd + (fillEnd - spreadEnd) * 0.44;
    const floodRaw = clamp((t - floodStart) / Math.max(0.02, fillEnd - floodStart), 0, 1);
    const floodRamp = floodRaw * floodRaw * (3 - 2 * floodRaw);
    const floodMul = floodRamp * (diag / 34);
    const baseScale = Math.pow(baseGrow, 0.8) * 0.72 + floodMul * 0.78;
    for (let c = 0; c < 2; c++) {
      const pts = sim.baseSpikes[c]!;
      const ox = c === 0 ? sim.width : 0;
      const oy = c === 0 ? 0 : sim.height;
      const cmds: string[] = [`M ${Math.round(pts[0]!)} ${Math.round(pts[1]!)}`];
      for (let i = 2; i < pts.length; i += 2) {
        const px = ox + (pts[i]! - ox) * baseScale;
        const py = oy + (pts[i + 1]! - oy) * baseScale;
        cmds.push(`L ${Math.round(px)} ${Math.round(py)}`);
        verts++;
      }
      cmds.push('Z');
      parts.push(cmds.join(' '));
    }
  }

  // Count eligible segments (slightly behind active tips so tips always ride over old theme)
  const lag = 0.025;
  let eligible = 0;
  for (let i = 0; i < sim.count; i++) {
    if (sim.birthTime[i]! + lag <= t) eligible++;
  }
  if (eligible === 0) {
    return parts.length > 0 ? `path('${parts.join(' ')}')` : "path('M 0 0 Z')";
  }

  // Budget 4 vertices per jagged kite/ribbon polygon
  const maxPolys = Math.max(40, Math.floor((maxVerts - verts) / 4));
  const stride = Math.max(1, Math.ceil(eligible / maxPolys));
  const diag = Math.hypot(sim.width, sim.height);
  const fillRamp =
    t <= cfg.phases.spreadEnd
      ? 0
      : (t - cfg.phases.spreadEnd) / Math.max(0.01, fillEnd - cfg.phases.spreadEnd);

  // 2. Emit jagged infection-halo quads along passed root segments
  let seen = 0;
  for (let i = 0; i < sim.count; i++) {
    const b = sim.birthTime[i]!;
    if (b + lag > t) continue;
    seen++;
    if (stride > 1 && (seen % stride !== 0) && sim.generation[i]! > 1) continue;
    if (verts + 4 > maxVerts) break;

    const age = t - b;
    const ax = sim.x0[i]!;
    const ay = sim.y0[i]!;
    const bx = sim.x1[i]!;
    const by = sim.y1[i]!;
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.hypot(dx, dy);
    if (len < 1) continue;

    const ux = dx / len;
    const uy = dy / len;
    const nx = -uy;
    const ny = ux;

    // Reveal width starts <= 70% of drawn ribbon (safely tucked inside tar) then swells as jagged halo
    const s0 = sim.seed0[i]!;
    const s1 = sim.seed1[i]!;
    const jagA = 0.72 + (s0 % 1) * 0.55;
    const jagB = 0.72 + (s1 % 1) * 0.55;

    const spreadHalo =
      age > 0.16
        ? Math.pow(clamp((age - 0.16) / Math.max(0.1, cfg.phases.spreadEnd), 0, 1), 1.8) *
          diag *
          0.032
        : 0;
    const fillHalo =
      fillRamp > 0 ? Math.pow(fillRamp, 1.3) * diag * 0.12 : 0;
    const rx = Math.max(1.5, sim.w0[i]! * 0.34 + spreadHalo + fillHalo);
    const ry = Math.max(1.5, sim.w1[i]! * 0.32 + (spreadHalo + fillHalo) * 0.88);

    // 4-point jagged diamond/ribbon spanning segment spine (never smooth circles)
    const p0x = Math.round(ax - ux * rx * 0.35 + nx * rx * 0.65 * jagA);
    const p0y = Math.round(ay - uy * rx * 0.35 + ny * rx * 0.65 * jagA);
    const p1x = Math.round(bx + ux * ry * 0.45 + nx * ry * 0.55 * jagB);
    const p1y = Math.round(by + uy * ry * 0.45 + ny * ry * 0.55 * jagB);
    const p2x = Math.round(bx + ux * ry * 0.2 - nx * ry * 0.65 * jagA);
    const p2y = Math.round(by + uy * ry * 0.2 - ny * ry * 0.65 * jagA);
    const p3x = Math.round(ax - ux * rx * 0.2 - nx * rx * 0.55 * jagB);
    const p3y = Math.round(ay - uy * rx * 0.2 - ny * rx * 0.55 * jagB);

    parts.push(`M ${p0x} ${p0y} L ${p1x} ${p1y} L ${p2x} ${p2y} L ${p3x} ${p3y} Z`);
    verts += 4;
  }

  return parts.length > 0
    ? `path('${parts.join(' ')}')`
    : "path('M 0 0 Z')";
}
