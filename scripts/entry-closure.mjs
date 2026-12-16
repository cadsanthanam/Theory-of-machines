// Entry closure: the files a first visit must download before the app starts.
// Starts from the assets referenced by index.html and follows STATIC imports between JS chunks.
// Dynamic import() and Vite's preload dependency lists are lazy chunks and are NOT part of the closure.
import { posix } from 'node:path';

/** @param {string} html index.html text */
export function htmlAssetRefs(html) {
  return [...html.matchAll(/(?:src|href)="\.\/(assets\/[^"]+)"/g)].map(m => m[1]);
}

/** Static import specifiers of a JS chunk, as asset paths (e.g. "assets/vendor-x.js"). */
export function staticImports(source, from) {
  const out = new Set();
  // import"./x.js"  |  import{a}from"./x.js"  |  export*from"./x.js"  (minified or not). A "(" right after "import" is a dynamic import and is skipped.
  for (const m of source.matchAll(/(?:^|[;}\s])(?:import|export)\s*(?:[\w$*{}\s,]+?\s*from\s*)?["'](\.{1,2}\/[^"']+\.js)["']/g)) {
    out.add(posix.normalize(posix.join(posix.dirname(from), m[1])));
  }
  return [...out];
}

/**
 * @param {string} html index.html text
 * @param {(path: string) => string} readText reads a built asset by dist-relative path
 * @returns {Set<string>} dist-relative paths in the entry closure
 */
export function entryClosure(html, readText) {
  const seen = new Set();
  const queue = htmlAssetRefs(html);
  while (queue.length) {
    const path = queue.pop();
    if (seen.has(path)) continue;
    seen.add(path);
    if (path.endsWith('.js')) queue.push(...staticImports(readText(path), path));
  }
  return seen;
}
