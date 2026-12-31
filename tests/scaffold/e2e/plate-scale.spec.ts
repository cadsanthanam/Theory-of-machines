import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
// The arrow scale printed on the Chapter 2 plates must stand clear of every label and drawn part of the Concepts pictures.
// The scale is found by its text, not by a marker of the component, so the test does not depend on how the scale is drawn.
const preview =
  (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode === 'preview';
// Fewest scales each Concepts picture shows, so that the test cannot pass by finding none. K03's picture has no arrows. K06's hides its scale and
// states the arrow size in words; if a scale appears there later, it is checked too.
const scales = { K01: 1, K02: 1, K03: 0, K04: 1, K05: 2, K06: 0, K07: 1 };
for (const [id, fewest] of Object.entries(scales)) {
  test(id + ' Concepts picture keeps its arrow scale clear of labels and parts', async ({ page }) => {
    if (!preview) return;
    for (const width of [320, 1366]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/Theory-of-machines/#/lab/' + id + '/concepts');
      const plate = page.locator('.kin-still .bench-plate');
      await expect(plate).toHaveCount(1);
      // The text grows to 16 CSS px once the plate has measured itself; measure the settled picture.
      await expect
        .poll(() =>
          plate.evaluate((svg: SVGSVGElement) => parseFloat(getComputedStyle(svg).fontSize) * svg.getScreenCTM()!.a),
        )
        .toBeGreaterThanOrEqual(15.95);
      await page.evaluate(async () => {
        await document.fonts.ready;
        await new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())));
      });
      const found = await plate.evaluate((svg: SVGSVGElement) => {
        const texts = [...svg.querySelectorAll('text')],
          words = (t: Element) => t.textContent!.trim(),
          box = (e: Element) => e.getBoundingClientRect(),
          frame = box(svg);
        // Two texts are compared by the boxes of their letters. getBoundingClientRect cannot be used for that: in Firefox it adds the dark outline
        // of the text, in Chromium and WebKit it does not. getBBox leaves the outline out in every browser.
        const letters = (t: SVGTextElement) => {
          const b = t.getBBox(),
            m = t.getScreenCTM()!;
          const corners = [0, 1, 2, 3].map((i) =>
            new DOMPoint(b.x + (i % 2) * b.width, b.y + (i > 1 ? b.height : 0)).matrixTransform(m),
          );
          const xs = corners.map((p) => p.x),
            ys = corners.map((p) => p.y);
          return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
        };
        const isScale = (t: Element) => !t.closest('[data-small-vector]') && /^[\d.]+ m\/s²?$/.test(words(t));
        const hits: string[] = [];
        const scaleTexts = texts.filter(isScale);
        for (const scale of scaleTexts) {
          const a = box(scale);
          if (a.left < frame.left || a.right > frame.right || a.top < frame.top || a.bottom > frame.bottom)
            hits.push(words(scale) + ' leaves the plate');
          const own = letters(scale);
          for (const label of texts) {
            const b = letters(label);
            if (label !== scale && own.left < b.right && b.left < own.right && own.top < b.bottom && b.top < own.bottom)
              hits.push(words(scale) + ' over the label ' + words(label));
          }
          // A turned link has a bounding box far larger than itself, so parts are tested by their painted area,
          // at points spread over the whole box of the scale as the browser reports it (with the outline in Firefox, the stricter case).
          for (const part of svg.querySelectorAll<SVGGeometryElement>('rect,circle,path,polyline')) {
            if (part.closest('defs') || part.parentElement === scale.parentElement) continue;
            const inverse = part.getScreenCTM()!.inverse(),
              style = getComputedStyle(part);
            let covered = false;
            for (let i = 0; i <= 30 && !covered; i++)
              for (let j = 0; j <= 10 && !covered; j++) {
                const p = new DOMPoint(a.left + (a.width * i) / 30, a.top + (a.height * j) / 10).matrixTransform(inverse);
                covered =
                  (style.fill !== 'none' && part.isPointInFill(p)) ||
                  (style.stroke !== 'none' && part.isPointInStroke(p));
              }
            if (covered) hits.push(words(scale) + ' over a drawn ' + part.tagName);
          }
        }
        return { labels: texts.length - scaleTexts.length, scales: scaleTexts.length, hits };
      });
      expect(found.hits, id + ' at ' + width + ' px').toEqual([]);
      expect(found.scales).toBeGreaterThanOrEqual(fewest);
      expect(found.labels).toBeGreaterThan(2);
    }
  });
}
