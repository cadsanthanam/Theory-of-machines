# D08 tests

Unit tests (`model`, `run`, `view`, `content`, and `rig` for the screens in jsdom) compare with `draft/fixtures.json`, which the Python reference writes without the model. `e2e/` holds two browser specs; they need a preview build that admits D08 and its model owner D07. Among other things they check the labels of the drawings at 320, 390 and 1366 px and two drags or more in a row; dragging and label sizes differ between browsers, so they are meant to be run in Chromium, Firefox and WebKit.

These are tests of drafts, not a gate pass. SSOT 5.2 records what was run.
