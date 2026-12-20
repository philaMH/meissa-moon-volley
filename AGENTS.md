# Agent notes

## Project

Moon Volley is a single static page, `Meissa-Moon-Volley_v2.html`, with images inlined as base64 (lines can be hundreds of KB long, so search with `grep` and trim output with `cut -c1-300` instead of printing whole lines). There is no build step. Merging to `main` makes Vercel deploy to production automatically.

The two big images (background photo and character sprite sheet) sit in a second `<script>` at the very end of the file, so the main script can run before they finish downloading. The background is an `<img id="bgimg">` under the canvas; the page shows a loading state until `mvBoot()` runs. Keep new base64 data out of the main script and the `<style>`.

`manifest.webmanifest`, `sw.js` and the icons in `assets/` make the page installable. `sw.js` is network-first on purpose, so a deploy reaches players on their next visit. Do not turn it into a cache-first worker.

## Versioning

The version shown in the header comes from `const APP_VERSION='vX.Y.Z'` near the top of the main `<script>` in `Meissa-Moon-Volley_v2.html`. Every change that ships to players must bump it in the same PR, sized to the change (semantic versioning):

- Patch (`Z`, e.g. v2.2.0 → v2.2.1): bug fixes, copy or style tweaks, small adjustments that add no new feature.
- Minor (`Y`, e.g. v2.2.1 → v2.3.0, reset `Z` to 0): a new feature or visible UI element, or a noticeable change to gameplay or online behavior that stays compatible.
- Major (`X`, e.g. v2.3.0 → v3.0.0, reset `Y` and `Z`): a redesign or a breaking change, such as an online protocol change that stops older clients from playing with newer ones.

Changes that don't affect the page (docs such as this file, repo config) don't need a bump.

When several PRs are open at once, bump the version against the latest `main` when rebasing, so two PRs don't claim the same number. State the old and new version in the PR description.

## How the owner checks a change

The owner reviews visible changes by eye before merging. When a PR changes what players see, finish with:

- the Vercel preview URL for the PR (from the Vercel bot comment), after its deployment succeeds
- the version the header should show
- the steps to reach the changed part, e.g. "start a match, look at the score digits"
- what looked different before
