# Game rules

Use `getPlacement` to check the chosen difficulty, then start with that difficulty and an empty `missionProgress` record. `getRunSummary` derives the current rank, next mission, bypassed levels and earned XP.

Call `previewNextHint` to display any XP cost before passing its hint ID to `revealHint`. Call `submitAnswer` with the selected answer and a caller-supplied completion timestamp. Both actions return an updated run on change. Keep that run in the caller's state.
