import fs from 'node:fs';
import path from 'node:path';

const WEB_URL = process.env.WEB_URL || 'http://localhost:3000';

// Parse expected strings directly from source files so zero external TS loader is needed
const stagesSource = fs.readFileSync(
  path.resolve('../../packages/content/src/stages.ts'),
  'utf8'
);
const faqsSource = fs.readFileSync(
  path.resolve('../../packages/content/src/faqs.ts'),
  'utf8'
);
const processContentSource = fs.readFileSync(
  path.resolve('src/features/process-3d/processContent.ts'),
  'utf8'
);
const tokensCss = fs.readFileSync(
  path.resolve('../../packages/ui/src/tokens.css'),
  'utf8'
);
const themeTs = fs.readFileSync(
  path.resolve('src/features/process-3d/theme.ts'),
  'utf8'
);

const decodeHtml = (html) =>
  html
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'");

const expectedStageStrings = [
  'Discovery',
  'Understanding your idea, your users and the problem to solve.',
  'Planning',
  'Choosing the right technology and mapping out how the product will be built.',
  'Development',
  'Turning ideas and plans into functional digital solutions.',
  'Testing',
  'Verifying functionality, improving reliability and refining the solution.',
  'Launch',
  'Delivering the completed solution and taking your idea live.',
  'Requirement gathering',
  'Architecture planning',
  'Frontend development',
  'Functional testing',
  'Production deployment',
  'Requirement document',
  'Project implementation plan',
  'Development demonstration',
  'Verified functionality',
  'Delivery confirmation',
  'Communication Cadence',
  '100% Code Ownership',
  'Hosting Freedom',
  'Discuss Your Requirements',
  '/contact',
  'How We Work — The 5-Stage Engineering Process',
  'How do you price your custom engineering projects?',
  'How long does a typical project take from start to finish?',
  'Who owns the code, intellectual property, and infrastructure?',
  'What happens after launch? Do you offer post-launch support?',
  'How do you communicate and collaborate during an active project?',
];

async function run() {
  console.log('--- Content Parity & Theme Integrity Check ---');
  const [legacyRes, newRes, compareRes] = await Promise.all([
    fetch(`${WEB_URL}/process-legacy`),
    fetch(`${WEB_URL}/how-we-work`),
    fetch(`${WEB_URL}/process-compare`),
  ]);

  if (legacyRes.status !== 200) throw new Error(`/process-legacy returned ${legacyRes.status}`);
  if (newRes.status !== 200) throw new Error(`/how-we-work returned ${newRes.status}`);
  if (compareRes.status !== 200) throw new Error(`/process-compare returned ${compareRes.status}`);

  const legacyHtml = decodeHtml(await legacyRes.text());
  const newHtml = decodeHtml(await newRes.text());
  const compareHtml = decodeHtml(await compareRes.text());

  const missingInLegacy = [];
  const missingInNew = [];

  for (const text of expectedStageStrings) {
    if (!legacyHtml.includes(text)) missingInLegacy.push(text);
    if (!newHtml.includes(text)) missingInNew.push(text);
  }

  console.log(`Legacy parity items checked: ${expectedStageStrings.length}, missing: ${missingInLegacy.length}`);
  if (missingInLegacy.length) console.log('Missing in legacy:', missingInLegacy);

  console.log(`New 3D parity items checked: ${expectedStageStrings.length}, missing: ${missingInNew.length}`);
  if (missingInNew.length) console.log('Missing in new:', missingInNew);

  const compareHasBothFrames =
    compareHtml.includes('/process-legacy') && compareHtml.includes('/how-we-work');
  console.log(`/process-compare iframe mounts verified: ${compareHasBothFrames}`);

  // Theme parity checks (verify hex tokens from tokens.css exist in theme.ts)
  const requiredHexes = ['#06070d', '#0b0d19', '#101324', '#9333ea', '#c084fc', '#f3f4fa', '#9ba3be', '#10b981'];
  const missingHexes = requiredHexes.filter(
    (hex) => !tokensCss.toLowerCase().includes(hex) || !themeTs.toLowerCase().includes(hex)
  );
  console.log(`Theme hex tokens verified (${requiredHexes.length}): missing=${missingHexes.length}`);

  if (missingInLegacy.length || missingInNew.length || !compareHasBothFrames || missingHexes.length) {
    process.exitCode = 1;
  } else {
    console.log('ALL PARITY & THEME CHECKS PASSED');
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
