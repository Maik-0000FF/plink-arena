<!--
SPDX-FileCopyrightText: 2026 Maik-0000FF
SPDX-License-Identifier: GPL-3.0-or-later
-->

# Settings

Open **Settings** in the main menu. Everything is saved at once, in your browser only. The length is remembered for each game.

- [Game](#game)
- [Crosshair](#crosshair)
- [All crosshairs](#all-crosshairs)
- [Camera and screen](#camera-and-screen)
- [Sound](#sound)
- [Controls](#controls)

## Game

![Settings, Game](assets/settings/game.webp)

| Setting | What it does |
|---|---|
| **Language** | English or German |
| **Sidebar** | All details, Score only or Hidden |
| **Comic words on hits** | The words in jagged bubbles in the comic look. Without them the points appear as a number |
| **Sharpness** | Resolution of the picture. Lower it if the game stutters |
| **Fullscreen** | The larger the picture, the better the camera sees the corner marks |
| **Fine-tuning** | Size and speed of the targets, and whether you [line up the sights yourself](#lining-up-the-sights-on-hard). Choosing a difficulty resets all three |

## Crosshair

![Settings, Crosshair](assets/settings/crosshair.webp)

| Setting | What it does |
|---|---|
| **Crosshair** | One of the designs below, or "Off" for a controller with its own sights |
| **Smoothing** | Less: the crosshair follows at once. More: it moves more calmly but reacts a little later |
| **Illumination** | Off, red, green or amber |
| **Brightness** | How strongly the illumination glows |

During a game, **V** switches to the next crosshair, **L** changes the illumination, **1** and **2** its brightness.

### All crosshairs

| | Name | Group | Description |
|---|---|---|---|
| <img src="assets/crosshairs/cross.webp" width="160" alt="Cross"> | **Cross** | Classic | Four glowing lines with a dot, the default |
| <img src="assets/crosshairs/red-dot.webp" width="160" alt="Red dot"> | **Red dot** | Classic | A single glowing dot, covers the least |
| <img src="assets/crosshairs/circle-with-dot.webp" width="160" alt="Circle with dot"> | **Circle with dot** | Classic | Easy to find again after fast movements |
| <img src="assets/crosshairs/chevron.webp" width="160" alt="Chevron"> | **Chevron** | Classic | The tip of the small roof is the aim, the target stays visible above it |
| <img src="assets/crosshairs/post.webp" width="160" alt="Post"> | **Post** | Scope | Black, the tip of the post is the aim |
| <img src="assets/crosshairs/mil-dot.webp" width="160" alt="Mil-dot"> | **Mil-dot** | Scope | Fine black cross with dots at equal distances |
| <img src="assets/crosshairs/duplex.webp" width="160" alt="Duplex"> | **Duplex** | Scope | Thick bars lead the eye to a fine cross |
| <img src="assets/crosshairs/notch-and-post.webp" width="160" alt="Notch and post"> | **Notch and post** | Iron sights | The top of the post is the aim, level with the edges of the notch |
| <img src="assets/crosshairs/ring-front-sight.webp" width="160" alt="Ring front sight"> | **Ring front sight** | Iron sights | Black ring, the target sits in its center |
| <img src="assets/crosshairs/aperture-sight.webp" width="160" alt="Aperture sight"> | **Aperture sight** | Iron sights | Look through the large ring and center the small one, the target sits in it |
| <img src="assets/crosshairs/hunter-tri-dot.webp" width="160" alt="Hunter tri-dot"> | **Hunter tri-dot** | Futuristic | Three dots that close in when a target is near |
| <img src="assets/crosshairs/cyborg-vision.webp" width="160" alt="Cyborg vision"> | **Cyborg vision** | Futuristic | Shows tilt, distance and movement |
| <img src="assets/crosshairs/starship.webp" width="160" alt="Starship"> | **Starship** | Futuristic | Reports when a target is locked |
| <img src="assets/crosshairs/fighter-jet.webp" width="160" alt="Fighter jet"> | **Fighter jet** | Futuristic | Head-up display with movement and distance |
| <img src="assets/crosshairs/hologram.webp" width="160" alt="Hologram"> | **Hologram** | Futuristic | Turning rings, shows how close the next target is |

### Lining up the sights on Hard

On the difficulty **Hard**, **Notch and post** and **Aperture sight** consist of two separate parts, like on a real sight: one at the back, one at the front. You have to bring both into one line with the target yourself. The shot always goes where the barrel points, so a crooked sight picture means a miss.

| | Lined up | Not lined up and tilted |
|---|---|---|
| **Notch and post** | <img src="assets/crosshairs/hard-notch-and-post-aligned.webp" width="280" alt="Post centered in the notch"> | <img src="assets/crosshairs/hard-notch-and-post-off.webp" width="280" alt="Post at the left edge of the notch and too low"> |
| **Aperture sight** | <img src="assets/crosshairs/hard-aperture-sight-aligned.webp" width="280" alt="Small ring centered in the large one"> | <img src="assets/crosshairs/hard-aperture-sight-off.webp" width="280" alt="Small ring off center in the large one"> |

- The camera cannot see your eye. The game assumes that you hold the controller properly **during the countdown** and remembers where your eye is.
- Keep your head still and move the controller around it, as if you were really looking along the barrel. Turning only your wrist moves the parts apart.
- If you have moved your head, aim at the center of the screen and press **C**. That lines up both parts again.
- On Easy and Medium both parts are always lined up. With **Line up the sights yourself** under **Game** you can turn this on or off for your own difficulty.

### Illumination

The classic crosshairs and the Hunter tri-dot take the color you choose, the other futuristic ones keep their own. Post, Mil-dot, Duplex and Notch and post get a glowing dot.

| Red | Green | Amber | Post with red center |
|---|---|---|---|
| <img src="assets/crosshairs/light-red.webp" width="160" alt="Cross in red"> | <img src="assets/crosshairs/light-green.webp" width="160" alt="Cross in green"> | <img src="assets/crosshairs/light-amber.webp" width="160" alt="Cross in amber"> | <img src="assets/crosshairs/post-illuminated.webp" width="160" alt="Post with red center"> |

## Camera and screen

![Settings, Camera and screen](assets/settings/camera.webp)

These values decide how accurately the crosshair follows the camera.

| Setting | What it does |
|---|---|
| **Screen diagonal** | The visible area of your screen in inches |
| **Screen shape** | Flat, Curved with its radius, or Automatic |
| **Camera field of view** | Measured by **Calibrate lens**, see [Camera setup](CAMERA-SETUP.md#getting-it-accurate) |
| **Camera exposure** | Automatic, or Fixed if you have set the exposure time yourself, see [Finding the right exposure time](EXPOSURE.md) |
| **Brighten dark scenes** | Helps when the crosshair disappears during fast movements. The colors become paler, so it is off by default |

### Curved screens

Data sheets give the curve as a number with an R, for example **1500R**. It is the radius in millimeters: if you continued the curve to a full circle, its radius would be 1.5 m. **The smaller the number, the stronger the curve.**

![Four screens from above: flat, 1800R, 1500R and 1000R. The smaller the number, the stronger the curve](assets/curve.svg)

Choose **Curved** and enter the number, if you know it. Otherwise leave **Screen shape** on **Automatic**, or let **Calibrate lens** measure it. **Flat** on a curved screen makes the crosshair noticeably less accurate.

**Set up camera** opens the [camera setup](CAMERA-SETUP.md).

## Sound

![Settings, Sound](assets/settings/sound.webp)

Separate volume for effects and for music and ambience.

## Controls

![Settings, Controls](assets/settings/controls.webp)

All keys at a glance. You also find them in the pause menu.

---

Back to the [README](../README.md).
