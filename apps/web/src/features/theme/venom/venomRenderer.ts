import {
  CornerGeometry,
  Point2D,
  VENOM_TUNABLES,
  VenomFieldSeed,
  VenomFrameSample,
} from './venomField';

export type VenomDirection = 'darkToLight' | 'lightToDark';

export interface VenomRenderOptions {
  direction: VenomDirection;
  /**
   * When true (Firefox / no-View-Transition fallback), fills the whole interior
   * cleanly without punching out the center so the symbiote covers the viewport
   * before swapping classes.
   */
  solidFill?: boolean;
  /** Overall opacity used during fallback dissolve phase */
  alpha?: number;
}

function traceSmoothPolygon(
  ctx: CanvasRenderingContext2D,
  anchor: Point2D,
  points: Point2D[]
): void {
  if (points.length === 0) return;
  ctx.moveTo(anchor.x, anchor.y);
  ctx.lineTo(points[0]!.x, points[0]!.y);
  for (let i = 0; i < points.length - 1; i++) {
    const curr = points[i]!;
    const next = points[i + 1]!;
    const midX = (curr.x + next.x) * 0.5;
    const midY = (curr.y + next.y) * 0.5;
    ctx.quadraticCurveTo(curr.x, curr.y, midX, midY);
  }
  const last = points[points.length - 1]!;
  ctx.lineTo(last.x, last.y);
  ctx.closePath();
}

function drawDropletsAndStrands(
  ctx: CanvasRenderingContext2D,
  cornerIdx: 0 | 1,
  corner: CornerGeometry,
  sample: VenomFrameSample,
  seed: VenomFieldSeed,
  palette: (typeof VENOM_TUNABLES.colors)[VenomDirection]
): void {
  const { progress } = sample;
  if (progress <= 0.04 || progress >= 0.96) return;

  const droplets = seed.droplets[cornerIdx];
  const count = corner.outerPoints.length;

  for (let i = 0; i < droplets.length; i++) {
    const drop = droplets[i]!;
    const [wStart, wEnd] = drop.detachWindow;
    if (progress < wStart || progress > wEnd) continue;

    const life = (progress - wStart) / Math.max(0.01, wEnd - wStart);
    const bulge = Math.sin(life * Math.PI);
    if (bulge <= 0.05) continue;

    const rayIdx = Math.min(count - 1, Math.max(0, Math.round(drop.u * (count - 1))));
    const basePt = corner.outerPoints[rayIdx]!;
    const theta = corner.thetas[rayIdx] ?? 0;

    // Detach forward along ray then pull slightly back as main tendril overtakes
    const reachDist = drop.aheadOffset * bulge * (1 - life * 0.25);
    const dx = Math.cos(theta);
    const dy = Math.sin(theta);

    const dropX = basePt.x + dx * reachDist;
    const dropY = basePt.y + dy * reachDist;
    const r = drop.radius * (0.6 + 0.55 * bulge);

    // Thin viscous strand bridging back to tendril while stretching
    if (life < 0.72) {
      ctx.beginPath();
      ctx.moveTo(basePt.x - dx * 4, basePt.y - dy * 4);
      const midX = (basePt.x + dropX) * 0.5 - dy * Math.sin(drop.phase + progress * 9) * 5;
      const midY = (basePt.y + dropY) * 0.5 + dx * Math.sin(drop.phase + progress * 9) * 5;
      ctx.quadraticCurveTo(midX, midY, dropX, dropY);
      ctx.strokeStyle = palette.base;
      ctx.lineWidth = Math.max(1.2, r * (1 - life) * 0.85);
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    // Bulbous symbiote droplet with tiny specular glint
    ctx.save();
    ctx.translate(dropX, dropY);
    ctx.rotate(theta);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * drop.stretch, r * 0.88, 0, 0, Math.PI * 2);
    ctx.fillStyle = palette.base;
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(-r * 0.15, -r * 0.28, r * 0.55, r * 0.22, -0.25, 0, Math.PI * 2);
    ctx.fillStyle = palette.specular;
    ctx.fill();
    ctx.restore();
  }
}

export function renderVenomOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  sample: VenomFrameSample,
  seed: VenomFieldSeed,
  options: VenomRenderOptions
): void {
  const palette = VENOM_TUNABLES.colors[options.direction];
  const alpha = options.alpha ?? 1;

  ctx.save();
  ctx.clearRect(0, 0, width, height);
  if (alpha <= 0.005) {
    ctx.restore();
    return;
  }
  ctx.globalAlpha = alpha;

  // 1. Soft contact shadow ahead of the advancing symbiote front
  ctx.save();
  ctx.beginPath();
  traceSmoothPolygon(ctx, sample.corners[0].anchor, sample.corners[0].outerPoints);
  traceSmoothPolygon(ctx, sample.corners[1].anchor, sample.corners[1].outerPoints);
  ctx.shadowColor = palette.dropShadow;
  ctx.shadowBlur = 22;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = palette.edgeDark;
  ctx.fill('nonzero');
  ctx.restore();

  // 2. Main viscous body gradient across the viewport diagonal
  const bodyGrad = ctx.createLinearGradient(width, 0, 0, height);
  bodyGrad.addColorStop(0, palette.deepShade);
  bodyGrad.addColorStop(0.28, palette.midTone);
  bodyGrad.addColorStop(0.5, palette.base);
  bodyGrad.addColorStop(0.72, palette.midTone);
  bodyGrad.addColorStop(1, palette.deepShade);

  ctx.save();
  ctx.beginPath();
  traceSmoothPolygon(ctx, sample.corners[0].anchor, sample.corners[0].outerPoints);
  traceSmoothPolygon(ctx, sample.corners[1].anchor, sample.corners[1].outerPoints);
  ctx.fillStyle = bodyGrad;
  ctx.fill('nonzero');

  // 3. Draw internal organic liquid ridges, hairline crimson veins, and specular streaks clipped inside body
  ctx.clip('nonzero');

  for (let cIdx = 0; cIdx < 2; cIdx++) {
    const corner = sample.corners[cIdx as 0 | 1];
    const pts = corner.outerPoints;
    const cPts = corner.clipPoints;
    const len = pts.length;

    // Subtle red veins weaving through thick goo band
    const veins = VENOM_TUNABLES.veinsPerCorner;
    ctx.strokeStyle = palette.vein;
    ctx.lineCap = 'round';
    for (let v = 0; v < veins; v++) {
      const idx = Math.min(len - 2, Math.max(1, Math.round(((v + 0.5) / veins) * (len - 1))));
      const pOuter = pts[idx]!;
      const pInner = cPts[idx]!;
      const midX = (pOuter.x + pInner.x) * 0.5;
      const midY = (pOuter.y + pInner.y) * 0.5;
      const perpX = -(pOuter.y - pInner.y) * 0.25;
      const perpY = (pOuter.x - pInner.x) * 0.25;
      const wave = Math.sin(sample.progress * 6 + v * 1.9 + seed.phaseOffsets[cIdx as 0 | 1]);

      ctx.beginPath();
      ctx.moveTo(pInner.x, pInner.y);
      ctx.quadraticCurveTo(
        midX + perpX * wave,
        midY + perpY * wave,
        pOuter.x - (pOuter.x - pInner.x) * 0.14,
        pOuter.y - (pOuter.y - pInner.y) * 0.14
      );
      ctx.lineWidth = 1.15;
      ctx.stroke();
    }

    // Glossy specular highlights riding just inside the outer tendril lobes
    ctx.beginPath();
    let started = false;
    for (let i = 0; i < len; i++) {
      const o = pts[i]!;
      const inner = cPts[i]!;
      const sx = o.x - (o.x - inner.x) * 0.24;
      const sy = o.y - (o.y - inner.y) * 0.24;
      if (!started) {
        ctx.moveTo(sx, sy);
        started = true;
      } else {
        ctx.lineTo(sx, sy);
      }
    }
    ctx.strokeStyle = palette.specularSoft;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();

    ctx.strokeStyle = palette.specular;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Inner liquid rim darkening right along outer silhouette edge
    ctx.beginPath();
    traceSmoothPolygon(ctx, corner.anchor, corner.outerPoints);
    ctx.strokeStyle = palette.edgeDark;
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  ctx.restore();

  // 4. Detached & rejoining symbiote droplets / strands ahead of tendrils
  drawDropletsAndStrands(ctx, 0, sample.corners[0], sample, seed, palette);
  drawDropletsAndStrands(ctx, 1, sample.corners[1], sample, seed, palette);

  // 5. Punch out interior revealed zone cleanly (inset slightly behind clip edge so seam stays hidden under goo)
  if (!options.solidFill) {
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    for (let cIdx = 0; cIdx < 2; cIdx++) {
      const corner = sample.corners[cIdx as 0 | 1];
      // Linear polygon slightly inset toward origin relative to clipPoints (zero subpixel seam)
      const insetPts: Point2D[] = corner.clipPoints.map((pt, idx) => {
        const outer = corner.outerPoints[idx]!;
        const dx = outer.x - pt.x;
        const dy = outer.y - pt.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 1) return pt;
        const insetPx = Math.min(dist * 0.3, 6);
        return {
          x: pt.x - (dx / dist) * insetPx,
          y: pt.y - (dy / dist) * insetPx,
        };
      });
      ctx.moveTo(corner.anchor.x, corner.anchor.y);
      for (let i = 0; i < insetPts.length; i++) {
        ctx.lineTo(insetPts[i]!.x, insetPts[i]!.y);
      }
      ctx.closePath();
    }
    ctx.fillStyle = '#000';
    ctx.fill('nonzero');
    ctx.restore();
  }

  ctx.restore();
}
