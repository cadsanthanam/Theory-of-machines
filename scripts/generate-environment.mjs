// Writes src/shared/plant/assets/studio.hdr and prints its SHA-256. With --check, only verifies that the committed file is what the generator produces.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { buildStudioHdr } from './studio-hdr.mjs';
const target = 'src/shared/plant/assets/studio.hdr', bytes = buildStudioHdr(), sha = createHash('sha256').update(bytes).digest('hex');
if (process.argv.includes('--check')) {
  const have = createHash('sha256').update(readFileSync(target)).digest('hex');
  if (have !== sha) { console.error('studio.hdr differs from the generator output: ' + have + ' vs ' + sha); process.exit(1); }
  console.log('studio.hdr matches the generator ' + sha);
} else {
  mkdirSync('src/shared/plant/assets', { recursive: true });
  writeFileSync(target, bytes);
  console.log('wrote ' + target + ' ' + bytes.length + ' bytes sha256 ' + sha);
}
