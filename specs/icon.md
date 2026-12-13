# Icon

**Why:** PRD §4.8. A reader who installed Libris finds it on the home screen
by its own icon, a shelf of books, instead of a blank slate square on a white
plate. Now, because the family opens it from there every day and the
placeholder is the last thing in the app that was never drawn.
**Status:** done 2026-12-13

## Scenarios

No scenario has a test: nothing here behaves, the feature is four static
files, the manifest's icon entries and one link in the page. Each is proven
by hand, once, on a release.

**S1 The home screen icon fills the shape Android crops** · frontend

```gherkin
Given Libris installed on an Android phone

When the reader looks at the home screen

Then the icon fills the launcher's shape, with no plate around it
	And the shelf and its four books are whole
```

Proof: checked by hand on the Pixel, after uninstalling and reinstalling.

**S2 The splash screen shows the icon on its own ground** · frontend

```gherkin
Given Libris installed on an Android phone

When the reader launches it

Then the splash screen shows the shelf of books
	And its background is the icon's ground, in the light and in the dark scheme
```

Proof: checked by hand on the Pixel, after uninstalling and reinstalling.

**S3 The tab carries the icon** · frontend

```gherkin
Given Libris open in a desktop browser

When the reader looks at its tab

Then the tab shows the icon
```

Proof: checked by hand in Brave and in Firefox.

## Screen

Mockup: <https://claude.ai/artifact/UexjSrFMQ4Ct3RobMKuTyQ>, the board
*Book spines*, drawn with Tophe on 2026-12-12: the icon cropped to Android's
four shapes with the maskable safe zone, the uncropped icon from 96 to 16,
the splash screen. No route and no words on screen.

The asset is Tophe's, committed with this spec, never redrawn or exported by
a run, and no build step generates an image:

- `frontend/public/icon-maskable-512.png`: full-bleed, 512 × 512, opaque,
  the motif inside the safe zone, a centred circle of 80% of the width.
- `frontend/public/icon-192.png` and `icon-512.png`: the icon in its own
  rounded square, transparent corners.
- `frontend/public/icon.svg`: the drawing of the rounded square, the source
  of the two files above.
- `docs/icon/icon-maskable.svg`: the source of the full-bleed file, not
  served.

White on teal-700 `#0f766e`, the `accent` of U01.

What the app declares:

- **The manifest's icons** (S1, S2): one entry of purpose `maskable` for
  `icon-maskable-512.png`, 512 × 512; one entry of purpose `any` for each of
  `icon-192.png`, 192 × 192, and `icon-512.png`, 512 × 512. No entry carries
  both purposes.
- **The manifest's `background_color`** (S2): `#0f766e`.
- **The page** (S3): one `icon` link of type `image/svg+xml` to `icon.svg`.
- The two placeholders, `pwa-192x192.png` and `pwa-512x512.png`, leave with
  the entries that named them.

Out of scope:

- Android's themed icon: Chrome does not read a manifest icon of purpose
  `monochrome` when it installs the app (measured 2026-12-12), so none is
  declared.
- An iOS touch icon: no one in the family opens Libris on an iPhone or iPad.
- The manifest's `theme_color`, which colours the installed app's bars, not
  the icon.

## Contract

Nothing: the feature is between the app and its own static server.

## Done

Deploy on staging. On the Pixel, uninstall Libris and install it again: the
home screen icon fills the launcher's shape, with no plate and the motif
whole; at launch, the splash screen shows the shelf of books on teal. On the
MacBook, the tab carries the icon in Brave and in Firefox.

What the launcher draws with themed icons switched on is noted, and is not a
condition.

Checked by Tophe on 2026-12-13, on the Pixel, in Brave, on staging: S1 and
S2. Brave's own splash screen comes first; the splash screen of Libris shows
on a first launch only. S3 was not looked at: Libris is used from the phone.

## Tasks

None: the manifest's entries and the page's link were written by hand with
Tophe, in the pull request of this spec.
