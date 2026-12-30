# C02 tests

Draft unit tests of the model, the run adapter, the view, the written content and the drawings (Vitest, this folder) and draft browser tests in `e2e/` (Playwright, Chromium only, on a preview build that admits the topic in the working copy). None of them qualifies the topic: it is a draft, in no build, with no faculty review. Never claim an unexecuted PASS.

Added on 29 December 2026: the drawing of the chapter cam against the model’s follower height, the two units of cam speed, the case view of every written problem, when each card’s lab link appears, the explored marks and the More of activity 2.

The cam drawing is dragged four times in a row in `e2e/`, with no text left selected (WebKit).
A drag from and to whole pixels near O turns the cam by the angle swept about O, measured inside the drawing's border, in `e2e/`.
