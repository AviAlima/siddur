# The guiding rule: it must work on every phone, and without internet

**This comes before any feature, effect or cleanup.** Many of the people who pray from this page, in the Haredi public above all, use **old iPhones with old iOS versions that will never be updated**. For them this is the main case, not an exception. New or old iPhone, new or old Android: every change must keep all of them working. If something cannot work on an old phone, give it a fallback or leave it out.

**Who we build for:** people with old phones, who keep Shabbat, and who sometimes have no internet. What matters is an experience that simply works for them. Everything beyond that is a bonus.

**Before every change, ask these three questions, and check the answers before publishing:**

1. **What happens on an old phone?** It must keep working there as it did before the change.
2. **What happens with no internet, or a weak one?** A phone that keeps a copy must still open and show the right thing. A phone that cannot keep one must behave as it did before.
3. **Can something old get stuck?** A kept copy, a page left open for days, or an icon opened after a week must not show yesterday's date, greeting or prayer. Anything that depends on the day is worked out from the clock when it is shown, never stored.

If a change would break any of these, do not publish it. Nothing that already works may be lost for something new.

## What must never break on an old phone

These come first, and are checked on the old-phone simulation in every release:

1. The page opens and the prayers can be read, in all three versions.
2. **Text size**: every one of the sizes changes every line of the prayer, and titles, remarks and guidance in the same ratio, and the choice is kept.
3. Moving on and back, by button and by swipe, and the continuous scroll.
4. Choosing the version, and the additions of the day, automatic and by hand.
5. The explanations: the small grey remarks, and the setting that hides them. The tefillin guidance is hidden and shown both from its own screen and from the settings.

Effects, animations and pictures may be simpler on an old phone. These five may not.

## Rules for every change

- **JavaScript: ES2015 syntax at most** (iOS 10.0 and up). No `async`, `Object.entries`, `**`, `??`, `?.`, `catch {`, object spread, `.flat()`, `.at()`, `replaceAll` or similar. One unsupported character leaves a white screen.
- **Keep `app.js` inside its function wrapper.** Without it Safari fails with a white screen, while Chrome works.
- **CSS: write the plain value first, then the modern one.** This covers `env()`, `min()`, `svh`, `inset` and flex `gap` (see the `.nogap` rules).
- **Never put `var()` inside `max()`, `min()` or `clamp()`.** An old browser does not skip such a line: it drops the whole property, and the plain value before it is lost too. This once froze the text size on old phones. Count the value in JavaScript, as `setSize()` does.
- **The yellow focus frame is for a keyboard only**, through the `.keys` class. Do not use `:focus-visible`: Safari then frames a button nobody chose when a window opens.
- **Detect features, never phone models.** Shims go in `compat.js`.
- **An extra must fail quietly.** If an effect or a button is not supported, the prayers still open.
- **Saved choices stay valid.** Do not change the meaning of any `siddur.*` key in `localStorage`.
- **What is read stands out.** Titles and explanations are a small grey remark in brackets, always smaller than the prayer, and a setting hides them. A note that changes the reading itself is always shown.
- **Do not change the prayer texts** unless asked to.
- **One siddur, several doors.** Each folder in `custom/` (such as `custom/shem-tov/`) opens this same siddur with other names. It holds only the names and its own manifest, and reads the list of scripts and styles from the main `index.html`. Never copy code into it. In `app.js` every picture path starts with `ROOT`, and links between screens stay `#id`, so that a reader never falls out to the main address and its names. Check the main address and a door in every release. `good-neighbors/` only sends an early link on to `custom/shem-tov/`.
- **Opening without internet** is done by `sw.js`. It finds the files to keep by reading `index.html`, `style.css` and the `img: "name"` entries of `app.js`, so there is no list to update. Pictures and fonts are kept by name: to replace one, give it a new name. Never delete `sw.js`; its head says how to switch it off.
- **Psalms** come in a file of their own, loaded behind the page so that the siddur opens as fast as before, and kept by name for opening without internet: if the text changes, give the file a new name. The card opens on the chapters of the day, worked out from the clock. Only the place where the reader stopped is stored (`siddur.tehillim`: chapter and verse), and it is offered as a line inside the page. No windows and no questions there.
- **Raise `?v=` in `index.html`** for every script or style file that changed.

## Checks before each release

1. Every script parses as ES2015.
2. All thirteen prayers open in all three versions (edot, ashk, sfard), with no errors. In Psalms: all 150 chapters, each day of the month, the last day of a short month, and going on from the same verse.
3. Safari as well as Chrome: a pass in Chrome alone does not count.
4. A simulated old iPhone and old Android, built from the **current** code, at 320px wide. A modern function that holds a variable must fail there as it does on a real phone, not just be deleted. Measure the text at every size and compare it with a new phone.
5. A computer screen, and dark mode.
6. Opening with no internet at both addresses, a phone that cannot keep a copy, a full storage, and a new version that replaces the kept one.
   Also a page left open, and a kept copy opened later, across the start and the end of Shabbat and a holiday: the greeting must change by itself.
7. After publishing, the live files match the repository.

Simulation is not a real old phone. Say so when reporting what was checked.
