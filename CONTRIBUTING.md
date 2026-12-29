<!--
SPDX-FileCopyrightText: 2026 Maik-0000FF
SPDX-License-Identifier: GPL-3.0-or-later
-->

# Contributing

Thanks for your interest in improving Plink Arena. Contributions of all kinds are welcome. One of the easiest and most helpful is telling how the game works with **your camera, screen and browser**.

## Reporting how it works for you

The game is developed with one camera and mostly in Firefox. Open an [issue](https://github.com/Maik-0000FF/plink-arena/issues) and name:

- the version, shown under **About** in the main menu
- browser and operating system, camera, size and shape of the screen
- the values under **Set up camera**: frame rate, aiming accuracy and exposure

If something is wrong, describe what you did and what you expected. Please do not post pictures of the camera image that show more than you want to share.

Built a controller? See [Built one? Show it](docs/CONTROLLER.md#built-one-show-it).

## Improving the translation

All texts are in [`js/config/i18n.js`](js/config/i18n.js). The German text is the key, the English one its value:

```js
'Kamera einrichten': 'Set up camera',
```

To improve an English text, change the value. If you change a German text, change it where it is used as well. `node tests/i18n.test.js` finds texts without a translation and entries nobody uses.

The game knows two languages so far. If you would like to add another one, open an issue first, because that needs a small change to the code.

## Adding a crosshair

Every crosshair is one entry in `SIGHTS` in [`js/render/sights.js`](js/render/sights.js). It draws around the origin with a few drawing helpers, and the menu, the preview and the key **V** pick it up by themselves:

```js
kreuz: {
  name: 'Kreuz', // German, with an English entry in i18n.js
  group: 'klassisch',
  lit: true, // glows in the color the player chose
  draw: p => {
    p.cross(6, 32);
    p.dot(0, 0, 1.8);
  },
},
```

## Submitting a change

1. Fork the repository, untick "Copy the `main` branch only", and create a branch from `dev`.
2. Open `index.html` in the browser. There is no build step.
3. Run the tests, they need only Node.js:
   ```bash
   node tests/game.test.js
   node tests/i18n.test.js
   node tests/ui.test.js
   ```
4. Format the code as described in the [README](README.md#development).
5. Open a pull request against the **`dev`** branch and describe what you changed and why. GitHub suggests `main`, so change the base branch. `main` only receives the tested state of `dev`.

Please keep to these rules, the tests check most of them:

- The game stores no camera image and makes no network requests.
- Controls come from the building blocks in [`js/ui/controls.js`](js/ui/controls.js), never from the browser.
- Values with a meaning are defined once, in `js/config` or `js/data`.
- `js/vendor` is not edited by hand, it holds the built [camera-pointer](https://github.com/Maik-0000FF/camera-pointer). Changes to the detection belong there.

## Versioning

Plink Arena follows [Semantic Versioning](https://semver.org/). The version lives in one place, `GAME_VERSION` in [`js/config/constants.js`](js/config/constants.js). Only the heading in [`CHANGELOG.md`](CHANGELOG.md) repeats it, and a test fails if both disagree.

## Security

Please report vulnerabilities as described in [SECURITY.md](SECURITY.md), not as a public issue.
