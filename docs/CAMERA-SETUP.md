<!--
SPDX-FileCopyrightText: 2026 Maik-0000FF
SPDX-License-Identifier: GPL-3.0-or-later
-->

# Setting up the camera

![The camera setup page](assets/pages/camera-setup.webp)

*The setup page as it opens before the first game: the test pattern on the left, the four steps and the three items in the sidebar. The page is gray because the camera controls the exposure itself, with a fixed exposure it is black. The camera picture in the sidebar is drawn for this screenshot, it does not come from a real camera. That is why the errors are smaller than you will see with yours.*

## Why

The game has no sensor that tells it where you are aiming. It only sees the camera image. In this image it looks for the four white marks in the corners of the playing field, and from their position, size and tilt it calculates the spot on the screen that the camera is pointing at.

That works well if three things are right, and the setup page checks exactly these:

| Item | What it means | What helps |
|---|---|---|
| **Corner marks** | The white marks are found in the camera image | Point the camera at the screen. If the image is too dark or too bright, the page says so |
| **Camera frame rate** | The camera delivers at least 20 frames per second | More light in the room. In dim light many webcams deliver fewer frames, and the crosshair stutters |
| **Aiming accuracy** | The crosshair is where the camera points, measured in millimeters | Use **Calibrate lens** and set your screen diagonal there |

Green with ✓ means good, yellow with ! means usable, red with ✗ means that something has to change. Below them the page gives the tip for the first item that is not green.

## How to use it

The page opens by itself before your first game. Later you find it as **Set up camera** in the main menu.

1. **Point the camera at the screen** until all four white corner marks are in the camera image. The small camera picture in the sidebar shows what the camera sees, with the calculated place of the marks drawn in green.
2. **Move the camera.** The thin cross follows it. You do not need to hit anything.
3. **If the cross is not where you are aiming,** aim at the dot in the center and press **C**. This tells the game which direction counts as straight ahead, which matters when the camera sits at an angle on a controller. It is kept until you reload the page.
4. **When the items are green or yellow,** press **Continue to the game** or **Done**.

## The test pattern

The page shows a grid with 15 dots. While the camera looks at it, the game measures at every dot how far the calculated position is from the true one.

- The grid lines are 50 mm apart, the rings around the center have a radius of 25, 50 and 100 mm.
- At every dot an arrow shows the direction of the error, enlarged, with the amount in millimeters: green up to 0.5 mm, yellow (brown on gray) up to 1.5 mm, red above. The larger the error, the thicker the ring.
- While the camera controls the exposure itself, the page is gray. Black would make the camera expose longer, and the marks would smear when you move it. Dark games are harder for the camera than this gray page: if the crosshair disappears there although everything is green here, set a fixed exposure or turn on **Brighten dark scenes**, see [Getting it accurate](#getting-it-accurate).
- The sidebar lists the mean error, the largest error, the spread at rest (put the camera down for this) and the latency.

![Test pattern with the measured values in the sidebar](assets/pages/camera-setup-values.webp)

The millimeters are only right if the **screen diagonal** under **Settings** matches your monitor. Play in fullscreen, or keep the browser at 100% zoom.

## Getting it accurate

- **Calibrate lens:** every camera sees a different angle, and the game needs to know it. Press the button, set the size and shape of your screen and press **Start**. Then move the whole camera to the left, right, up and down, keep aiming at the center and hold still for a moment in between. Turning it on the spot is not enough. The page checks off the directions that are done. On a curved monitor this also measures the curve radius. At the end the game shows the distance it has calculated. Check it with a tape measure, from the lens to the center of the screen.

  | 1. Prepare | 2. Measure | 3. Check |
  |---|---|---|
  | ![Screen settings and what to watch for, with the button Start](assets/pages/calibrate-prepare.webp) | ![Left and right are done, up and down are still missing](assets/pages/calibrate-measure.webp) | ![Field of view and calculated distance](assets/pages/calibrate-result.webp) |

- **Measure latency:** the center dot goes dark four times, and the game measures how long it takes until the camera reports it.
- **Screen shape:** if you know the radius of your curved monitor, choose "Curved" and enter it. The setting "Automatic" estimates the curve from the camera image, and **Calibrate lens** measures it.
- **Exposure:** fast movements stay sharp only with a short exposure time. In Chromium based browsers the game sets it, if the camera supports it. In other browsers you can set a fixed time of about 8 ms in the settings of the camera and choose "Fixed" under **Settings**. If that is not possible and the crosshair disappears during fast movements, turn on **Brighten dark scenes**: a dark screen makes the camera expose longer. The colors become paler, so it is off by default. [Finding the right exposure time](EXPOSURE.md) has the measurements and the steps for your own camera.
- **Autofocus:** many webcams focus again whenever they are moved, and the image is blurred for that moment. Turn the autofocus off, see [Autofocus](EXPOSURE.md#autofocus).
- **Distance:** about 1 m works well. You can go closer, but then only one or two marks are in the camera image when you aim at a corner.
- **T** switches between the test pattern and a target for trial shots. On the target a click leaves a trial shot, **X** clears them, **V** switches to the next crosshair, **L** changes the illumination, **1** and **2** its brightness.

![The target for trial shots](assets/pages/camera-target.webp)

---

Back to the [README](../README.md).
