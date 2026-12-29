<!--
SPDX-FileCopyrightText: 2026 Maik-0000FF
SPDX-License-Identifier: GPL-3.0-or-later
-->

# Finding the right exposure time

**In short:** set the camera to a fixed exposure time of **8 ms**, raise the gain if the picture is too dark, and choose **Camera exposure: Fixed** under **Settings**. The rest of this page explains why, and how to find the best value for your own camera.

## Why it matters

While the camera takes a picture, your hand keeps moving. The longer the exposure, the more the corner marks smear. When they smear too much, the game no longer finds them and the crosshair disappears.

With automatic exposure the camera decides for itself, and it looks at the brightness of the screen. In dark scenes it exposes longer, so fast movements are lost exactly there.

## What was measured

A fast sweep through all four corners of the screen, about 11 seconds per run, from a distance of about 1 m. The number is the share of camera images in which the aim was right to within 5 mm. Where there were several runs, all of them are listed.

| Exposure | Content of the screen | Time the camera used | Aim within 5 mm |
|---|---|---|---|
| Fixed | light | 8 ms | 100%, 100% |
| Fixed | 40% gray | 8 ms | 100%, 100% |
| Fixed | black | 8 ms | 91%, 93%, 99% |
| Automatic | light | 10 ms | 69%, 90% |
| Automatic | 40% gray | 10 to 20 ms | 91%, 94%, 96%, 98%, 100% |
| Automatic | 5% gray | 20 ms | 88%, 94% |
| Automatic | black | 30 ms | 0%, 41% |

What follows from this:

- **A fixed 8 ms was the best choice for every content,** including black.
- **Automatic exposure is weakest on a black screen.** The camera chose 30 ms there and turned the gain all the way up.
- **A brighter picture helps with automatic exposure, but does not replace a fixed time.** This is what **Brighten dark scenes** under **Settings** does.

These are few runs with one ordinary webcam and one person, made while the detection was still being developed. They show a direction. Your camera may behave differently, so it is worth trying it out.

## How fast you can move

This table is calculated, not measured. Artificial camera images were blurred more and more until the marks were no longer found reliably: from about 13 pixels of blur at 0.8 m, and from about 9 pixels at 1.2 m. The values are how fast the camera may turn before that happens, for a field of view of 69 degrees and an image width of 1280 pixels.

| Exposure time | At 0.8 m | At 1.2 m |
|---|---|---|
| 4 ms | 200°/s | 140°/s |
| 8 ms | 100°/s | 70°/s |
| 10 ms | 80°/s | 55°/s |
| 20 ms | 40°/s | 30°/s |
| 30 ms | 25°/s | 20°/s |

Half the time allows twice the speed, and being closer helps too. Take the numbers as a comparison between the rows. With a real camera the limit can be elsewhere.

## Setting a fixed time

**Chromium based browsers:** nothing to do if the camera supports it. The game sets 8 ms itself. **Set up camera** shows "fixed" in the row **Exposure**.

**Linux:** with `v4l2-ctl` from the package v4l-utils.

1. Find the camera: `v4l2-ctl --list-devices`
2. Show what it can do: `v4l2-ctl -d /dev/video0 --list-ctrls-menus`
3. Set 8 ms: `v4l2-ctl -d /dev/video0 -c auto_exposure=1 -c exposure_time_absolute=80`

The time is given in steps of 0.1 ms, so 80 means 8 ms. In `auto_exposure`, 1 is the manual mode. If the names differ on your system, use those from step 2.

**Windows:** in the software of the camera maker or in the driver settings of the camera. Many drivers count in powers of two: -7 means 1/128 s, which is about 8 ms, -6 about 16 ms and -8 about 4 ms. This has not been tried with the game.

**macOS:** with the software of the camera maker, if it offers the exposure time. This has not been tried with the game.

Afterwards choose **Camera exposure: Fixed** under **Settings**. The camera may forget the values when it is unplugged or the computer restarts. If the crosshair suddenly gets worse, check them first.

## Autofocus

A camera with autofocus looks for the sharpest picture again when it is moved. Until it has found it, the marks are blurred and the crosshair disappears. You see it in the small camera picture of **Set up camera**: it is sharp while you hold still and gets blurred when you move. Turn the autofocus off and set the focus once for your distance. The game does not change the focus itself.

**Linux:** first the autofocus, then the focus, as two commands. Most cameras refuse the second one while the autofocus is on.

1. `v4l2-ctl -d /dev/video0 -c focus_automatic_continuous=0`
2. `v4l2-ctl -d /dev/video0 -c focus_absolute=20`

On older systems the first one is called `focus_auto`. `v4l2-ctl -d /dev/video0 --list-ctrls` shows the names, the range and the steps of your camera. With many cameras a small value means far away. Open **Set up camera**, hold the camera at your usual distance and try values until the marks in the small picture are sharp.

**Windows:** in the software of the camera maker, or in the properties of the camera on the tab **Camera Control**: clear **Auto** next to **Focus** and move the slider until the marks are sharp. The exposure is on the same tab. This has not been tried with the game.

**macOS:** with the software of the camera maker, if it offers the focus. This has not been tried with the game.

Use **Calibrate lens** again afterwards: with many cameras the angle of view changes a little with the focus.

## Back to normal

A camera with a fixed short time is too dark for a video call.

- **Set by the game** (Chromium based browsers): the game gives the camera its own setting back when it turns it off, that is in the menu and after a round. Return to the menu before you close the page: a closed page cannot do it any more, and the camera stays too dark. If that has happened, open **Set up camera** once and go back to the menu, or unplug the camera.
- **Set by yourself:** unplug the camera and plug it in again, that is enough for most. On Linux you can also turn the automatic mode back on: `v4l2-ctl -d /dev/video0 -c auto_exposure=3`. In the software of the camera maker choose automatic exposure.
- **Autofocus:** on Linux `v4l2-ctl -d /dev/video0 -c focus_automatic_continuous=1`, otherwise tick **Auto** again.

Afterwards set **Camera exposure** to **Automatic** in the game, or set the fixed time again before you play.

**Calibrate lens** changes nothing in the camera. Its values are only stored in your browser.

## Finding your own best value

Do this in the light you usually play in, and keep your distance the same for all steps.

1. Set the time to 8 ms, choose **Fixed** under **Settings**, **Camera exposure**, and open **Set up camera**. The page is black then, like the dark games. On **Automatic** it is gray, and the values would look better than they are in a game.
2. **Are the marks detected?** If the page says the image is too dark, raise the **gain** of the camera first, not the time. If it says too bright, lower the gain.
3. **Is the frame rate right?** The row **Frames per second** should stay at the usual value of your camera, mostly 30. If it drops, turn off the setting that lets the camera lower its frame rate. On Linux it is often called `exposure_dynamic_framerate`.
4. **Is the crosshair calm?** Put the camera down so that it looks at the screen, and note the spread at rest in the sidebar. A high gain makes the picture noisy, and the spread grows.
5. **Does it keep up?** Sweep quickly from corner to corner for about ten seconds and count how often the crosshair disappears.
6. Repeat steps 2 to 5 with other times and write the results down:

| Time | Gain | Marks detected | Frames per second | Spread at rest | Dropouts in 10 s |
|---|---|---|---|---|---|
| 4 ms | | | | | |
| 8 ms | | | | | |
| 12 ms | | | | | |
| 16 ms | | | | | |

**Which one to take:** the one with the fewest dropouts. If two are equal, take the one with the smaller spread at rest. If even 8 ms is too dark with a high gain, more light in the room helps more than a longer time.

## If you cannot set a fixed time

- Play in a brighter room.
- Turn on **Brighten dark scenes** under **Settings**. The colors become paler, but the camera exposes for a shorter time.
- Go a little closer to the screen, as long as at least two marks stay in the camera image.
- Move more calmly in dark scenes.

---

Back to the [README](../README.md).
