import fs from 'node:fs';
import path from 'node:path';

const TOKENS_PATH = path.resolve(process.cwd(), 'packages/ui/src/tokens.css');

function parseHex(hex) {
  const clean = hex.trim();
  if (!/^#[0-9a-fA-F]{6}$/.test(clean)) {
    throw new Error(`Invalid 6-digit hex color: ${hex}`);
  }
  return [
    parseInt(clean.slice(1, 3), 16),
    parseInt(clean.slice(3, 5), 16),
    parseInt(clean.slice(5, 7), 16),
  ];
}

function linearize(channel) {
  const c = channel / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminance(hex) {
  const [r, g, b] = parseHex(hex);
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

function contrastRatio(hexA, hexB) {
  const l1 = luminance(hexA);
  const l2 = luminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function extractBlockVars(css, blockRegex) {
  const match = css.match(blockRegex);
  if (!match) {
    throw new Error(`Could not locate theme block matching ${blockRegex}`);
  }
  const body = match[1];
  const vars = {};
  const varRe = /(--[a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{6})\s*;/g;
  let m;
  while ((m = varRe.exec(body)) !== null) {
    vars[m[1]] = m[2].toUpperCase();
  }
  return vars;
}

function main() {
  const css = fs.readFileSync(TOKENS_PATH, 'utf8');
  const dark = extractBlockVars(css, /(?:^|\r?\n):root,\s*\r?\n\s*:root\.dark\s*\{([\s\S]*?)\}/);
  const light = extractBlockVars(css, /(?:^|\r?\n):root\.light\s*\{([\s\S]*?)\}/);

  const checks = [];
  for (const [name, t] of [
    ['dark', dark],
    ['light', light],
  ]) {
    for (const bgKey of ['--bg', '--bg-subtle', '--surface']) {
      const bg = t[bgKey];
      checks.push(
        { theme: name, fg: '--text', bg: bgKey, min: 4.5, ratio: contrastRatio(t['--text'], bg) },
        { theme: name, fg: '--text-muted', bg: bgKey, min: 4.5, ratio: contrastRatio(t['--text-muted'], bg) },
        { theme: name, fg: '--text-subtle', bg: bgKey, min: 4.5, ratio: contrastRatio(t['--text-subtle'], bg) },
        { theme: name, fg: '--accent-ink', bg: bgKey, min: 4.5, ratio: contrastRatio(t['--accent-ink'], bg) },
        { theme: name, fg: '--border-control', bg: bgKey, min: 3.0, ratio: contrastRatio(t['--border-control'], bg) }
      );
    }
    checks.push({
      theme: name,
      fg: '--accent-fg',
      bg: '--accent',
      min: 4.5,
      ratio: contrastRatio(t['--accent-fg'], t['--accent']),
    });
  }

  let failed = 0;
  for (const c of checks) {
    const ok = c.ratio >= c.min;
    if (!ok) failed++;
    const status = ok ? 'PASS' : 'FAIL';
    console.log(
      `${status} [${c.theme}] ${c.fg} on ${c.bg}: ${c.ratio.toFixed(2)}:1 (min ${c.min}:1)`
    );
  }

  if (failed > 0) {
    console.error(`\nContrast check failed (${failed} pair(s) below threshold).`);
    process.exit(1);
  }
  console.log(`\nAll ${checks.length} WCAG contrast checks passed.`);
}

main();
