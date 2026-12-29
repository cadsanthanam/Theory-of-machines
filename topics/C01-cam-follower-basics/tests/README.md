# C01 tests

Draft unit tests of the model, the run adapter, the view, the written content and the drawings (Vitest, this folder) and draft browser tests in `e2e/` (Playwright, Chromium only, on a preview build that admits the topic in the working copy). None of them qualifies the topic: it is a draft, in no build, with no faculty review. Never claim an unexecuted PASS.

29 December 2026: added cases for the links from problems into the Experiment (which card has one, and when), the case view, the rise and return bands and dots, the gap line, the table of both sides and the explored marks.

The cam drawing is dragged four times in a row in `e2e/`, with no text left selected (WebKit).
A drag from and to whole pixels near O turns the cam by the angle swept about O, measured inside the drawing's border, in `e2e/`.
