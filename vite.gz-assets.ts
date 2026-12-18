import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { gzipSync } from 'node:zlib';
import type { Plugin } from 'vite';

// `import url from './casting.glb?gz'` (docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md, plan item P1-1, finding C-01).
// The review hosts compress text but send .glb and .hdr files as they are, so a 636 kB casting that gzip would bring to 144 kB travels at full size.
// In a build this plugin emits the file gzipped (assets/<name>.glb-<hash>.gz) and the import gives its URL; the stage inflates it in the browser
// (src/shared/plant/inflate.ts), whatever the host does. On the dev server and in unit tests the import gives the plain file, which the same
// loader recognises by its first bytes and uses as it is. The source files in the repository stay uncompressed, so their recorded hashes hold.
const QUERY = '?gz';
export function gzAssets(): Plugin {
  let building = false;
  return {
    name: 'tomm-gz-assets',
    enforce: 'pre',
    configResolved(config) { building = config.command === 'build'; },
    async resolveId(source, importer) {
      if (!source.endsWith(QUERY)) return null;
      const file = await this.resolve(source.slice(0, -QUERY.length), importer, { skipSelf: true });
      return file ? file.id + QUERY : null;
    },
    load(id) {
      if (!id.endsWith(QUERY)) return null;
      const file = id.slice(0, -QUERY.length);
      if (!building) return `import url from ${JSON.stringify(file + '?url')};\nexport default url;\n`;
      // Level 9 and zlib's fixed header (no file name, no time) give the same bytes for the same source, so the fingerprint in the name is stable.
      const reference = this.emitFile({ type: 'asset', name: basename(file) + '.gz', source: gzipSync(readFileSync(file), { level: 9 }) });
      return `export default import.meta.ROLLUP_FILE_URL_${reference};\n`;
    },
  };
}
