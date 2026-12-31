# The guiding rule: it must work on every phone

**This comes before any feature, effect or cleanup.** People of all ages pray from this page, many on old phones. New or old iPhone, new or old Android: every change must keep all of them working. If something cannot work on an old phone, give it a fallback or leave it out.

## Rules for every change

- **JavaScript: ES2017 at most** (iOS 10.3 and up). No `??`, `?.`, `catch {`, object spread, `.flat()`, `.at()`, `replaceAll` or similar. One unsupported character leaves a white screen.
- **Keep `app.js` inside its function wrapper.** Without it Safari fails with a white screen, while Chrome works.
- **CSS: write the plain value first, then the modern one.** This covers `env()`, `min()`, `svh`, `inset` and flex `gap` (see the `.nogap` rules).
- **Detect features, never phone models.** Shims go in `compat.js`.
- **An extra must fail quietly.** If an effect or a button is not supported, the prayers still open.
- **Saved choices stay valid.** Do not change the meaning of any `siddur.*` key in `localStorage`.
- **What is read stands out.** Titles and explanations stay behind the small sign unless the reader turns them on. Only a note that changes the reading itself is always shown.
- **Do not change the prayer texts** unless asked to.
- **Raise `?v=` in `index.html`** for every script or style file that changed.

## Checks before each release

1. Every script parses as ES2017.
2. All nine prayers open in all three versions (edot, ashk, sfard), with no errors.
3. Safari as well as Chrome: a pass in Chrome alone does not count.
4. A simulated old iPhone and old Android, built from the **current** code, at 320px wide.
5. A computer screen, and dark mode.
6. After publishing, the live files match the repository.

Simulation is not a real old phone. Say so when reporting what was checked.
