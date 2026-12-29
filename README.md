<!--
SPDX-FileCopyrightText: 2026 Maik-0000FF
SPDX-License-Identifier: GPL-3.0-or-later
-->

# Plink Arena | Aim with your webcam, play in the browser

<p align="center"><img height="128" src="assets/icon.svg" alt="Plink Arena"></p>

[![License: GPL-3.0-or-later](https://img.shields.io/badge/License-GPL--3.0--or--later-blue.svg)](https://www.gnu.org/licenses/gpl-3.0)
[![CI](https://github.com/Maik-0000FF/plink-arena/actions/workflows/ci.yml/badge.svg)](https://github.com/Maik-0000FF/plink-arena/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/Maik-0000FF/plink-arena)](https://github.com/Maik-0000FF/plink-arena/releases/latest)
![Runs in the browser](https://img.shields.io/badge/runs%20in-the%20browser-4ade80)
![No build step](https://img.shields.io/badge/build%20step-none-555)
![Languages: English, German](https://img.shields.io/badge/languages-English%20%7C%20German-0b7285)
[![Sponsor](https://img.shields.io/badge/Sponsor-%E2%9D%A4-pink?logo=github)](https://github.com/sponsors/Maik-0000FF)
[![Ko-fi](https://img.shields.io/badge/Ko--fi-Support%20me-ff5e5b?logo=ko-fi&logoColor=white)](https://ko-fi.com/maik0000ff)

**A quick game of skill for in between** - hold a webcam in your hand, point it at the screen and fire with the mouse button.

**[Play it in the browser](https://maik-0000ff.github.io/plink-arena/)**

The game shows a small white mark in each corner of the playing field. From the way these marks appear in the camera image it works out where the camera is pointing, and puts the crosshair there. The library behind it is [camera-pointer](https://github.com/Maik-0000FF/camera-pointer). No special hardware, no installation, no account: it is a web page that runs entirely on your own computer.

**Features:**

- Ten games: a fairground shooting gallery, outer space, three retro arcade games, a Texas Star, a knockdown range, a running target, a ring target and free practice
- Aim at your monitor with any webcam
- No webcam at hand? Try all games with the mouse first
- A guided camera setup with a test pattern that measures the aiming error in millimeters
- Two looks for every game (Comic and Retro), several crosshairs, three difficulty levels and fine-tuning
- Sounds and music that are generated in the browser, no audio files
- English and German
- Works offline from a downloaded copy, makes no network requests and never stores the camera image
- You can [build your own controller](docs/CONTROLLER.md): it needs only a webcam and the button of a mouse

## Demo

![Shooting Gallery in play](docs/assets/demo.gif)

| Main menu | Outer Space |
|---|---|
| ![Main menu](docs/assets/pages/menu.webp) | ![Outer Space](docs/assets/games/outer-space.webp) |

| Knockdown Range | Pixel Maze | Texas Star |
|---|---|---|
| ![Knockdown Range](docs/assets/games/knockdown-range.webp) | ![Pixel Maze](docs/assets/games/pixel-maze.webp) | ![Texas Star](docs/assets/games/texas-star.webp) |

**[All ten games with pictures](docs/GAMES.md)**

### Documentation

- **[Quick start](#quick-start)**
- **[The games](docs/GAMES.md)**
- **[Settings and crosshairs](docs/SETTINGS.md)**
- **[Camera setup](docs/CAMERA-SETUP.md)**
- **[Finding the right exposure time](docs/EXPOSURE.md)**
- **[Build your own controller](docs/CONTROLLER.md)**
- **[Troubleshooting](docs/TROUBLESHOOTING.md)**
- **[Changelog](CHANGELOG.md)**
- **[Contributing](CONTRIBUTING.md)**

## Contents

- [Quick start](#quick-start)
- [Setting up the camera](#setting-up-the-camera)
- [Games](#games)
- [Options and settings](#options-and-settings)
- [Controls](#controls)
- [Build your own controller](#build-your-own-controller)
- [Troubleshooting](#troubleshooting)
- [Privacy](#privacy)
- [Safety](#safety)
- [Development](#development)
- [Support](#support)
- [License](#license)

## Quick start

**What you need:**

- A current desktop browser. The game is developed and tested in Firefox.
- A webcam you can hold in your hand, and a mouse.
- A browser window that is as large as possible, ideally full screen (**F11** or the button under **Settings**).

**How to start:**

1. Open the [game page](https://maik-0000ff.github.io/plink-arena/), or download the repository and open `index.html` in the browser.
2. Choose **Play**, pick a game and press **Start**.

   ![Choosing a game](docs/assets/pages/games.webp)

3. Allow access to the camera.
4. Before your first game, the [camera setup](#setting-up-the-camera) opens once. Follow its four steps and press **Continue to the game**.
5. After the countdown the game begins. Aim with the camera, fire with the left mouse button. Keep the mouse pointer on the playing field, not on the sidebar, a button or another window: a click there does not fire. Where on the playing field it is does not matter, only the camera aims.

**Without a webcam:** choose **Try it with the mouse** in the main menu. The mouse aims, the camera stays off, and best results are not saved, because aiming is far easier that way.

## Setting up the camera

![The camera setup page](docs/assets/pages/camera-setup.webp)

*The setup page as it opens before the first game. The camera picture in the sidebar is drawn for this screenshot, it does not come from a real camera.*

The game has no sensor that tells it where you are aiming. It finds the four corner marks in the camera image and calculates from them where the camera points. The setup page checks the three things this depends on: the marks are found, the camera delivers enough frames, and the crosshair is accurate. It opens once before your first game and stays available as **Set up camera** in the main menu.

**[Camera setup in detail](docs/CAMERA-SETUP.md):** why it is needed, the four steps, the test pattern and how to get it accurate.

## Games

| Name | Goal |
|---|---|
| Shooting Gallery | Ducks, hares, stars, balloons, clay pipes and a spinning wheel: score as many points as you can before time runs out |
| Outer Space | UFOs, asteroids and comets against the clock. Hitting the astronaut costs points |
| Pixel Maze | Retro: ride through 3D corridors and hit the slimes, ghosts and robots before they reach you |
| Pixel Invasion | Retro: stop the formation before it reaches the ground |
| Pixel Flight | Retro: hit the zigzagging birds before they escape |
| Texas Star | Five plates on a swinging star |
| Knockdown Range | Eight figures as fast as possible |
| Running Target | One shot per run, first slow, then fast |
| Ring Target | Aim for the ten, no clock |
| Free Practice | Practice without clock or score |

**[The games in detail](docs/GAMES.md):** a picture of each game, its rules, and what happens before, during and after a round.

## Options and settings

On the **Choose a game** page:

- **Length:** seconds, rounds, runs, shots or lives, depending on the game.
- **Difficulty:** Easy, Medium, Hard, or your own target size and speed.
- **Look:** Comic or Retro for every game.

Under **Settings**:

- **Game:** language, sidebar (All details, Score only or Hidden), comic words on hits (on or off), sharpness (lower it if the game stutters), fullscreen and fine-tuning of target size and speed.
- **Crosshair:** smoothing (less follows at once, more moves calmly), 15 designs (classic, scope, iron sights and futuristic), or "Off" for a controller with its own sights. Illumination color and brightness.
- **Camera and screen:** screen diagonal, screen shape (flat or curved, with curve radius), the camera's field of view, who sets its exposure, and brightening of dark scenes (off by default). The first values determine how accurately the crosshair follows the camera.
- **Sound:** separate volume for effects and for music and ambience.
- **Controls:** all keys at a glance.

**[Settings in detail](docs/SETTINGS.md):** every page with a picture, and a list of all crosshairs.

## Controls

| Key | Action |
|---|---|
| Left mouse button | Fire (with the mouse pointer on the playing field) |
| <kbd>C</kbd> | Set center |
| <kbd>V</kbd> | Next crosshair |
| <kbd>L</kbd> | Illumination: off, red, green, amber |
| <kbd>1</kbd> / <kbd>2</kbd> | Illumination brightness down / up |
| <kbd>H</kbd> | Show or hide the sidebar |
| <kbd>X</kbd> | New target (Free Practice), clear trial shots (Set up camera) |
| <kbd>T</kbd> | Test pattern or target (Set up camera) |
| <kbd>Esc</kbd> | Pause and resume |

## Build your own controller

The game needs only two things from a controller: a camera that looks where you aim, and a button that sends a left click. A webcam and the circuit board of a cheap Bluetooth mouse are enough.

**[How to build a controller](docs/CONTROLLER.md)**

Built a working one? I would love to see it, and to link your design with build instructions here. See [Built one? Show it](docs/CONTROLLER.md#built-one-show-it).

## Troubleshooting

- ["Corner marks not detected"](docs/TROUBLESHOOTING.md#corner-marks-not-detected)
- [The crosshair stutters](docs/TROUBLESHOOTING.md#the-crosshair-stutters)
- [The crosshair jumps or drifts near the edge of the screen](docs/TROUBLESHOOTING.md#the-crosshair-jumps-or-drifts-near-the-edge-of-the-screen)
- [The crosshair disappears during fast movements](docs/TROUBLESHOOTING.md#the-crosshair-disappears-during-fast-movements)
- [The crosshair is beside the spot you aim at](docs/TROUBLESHOOTING.md#the-crosshair-is-beside-the-spot-you-aim-at)

## Privacy

The camera image is processed on your device only. It is never stored and never sent anywhere. The game saves no files, collects no usage data and makes no network requests. A security policy in the page makes the browser refuse to send anything. Settings and best scores are kept in the storage of your browser and stay there. The full privacy notice is on the page **About** in the game.

## Safety

This is a game for a camera controller. Never use a real weapon, an airgun or anything else that can fire as a controller.

## Development

There is no build step, and the game itself needs no packages. The tests run without a browser and need only [Node.js](https://nodejs.org) 22.18 or later:

```
node --run test
```

Lint and formatting need two tools. With [pnpm](https://pnpm.io), `pnpm install` gets them once, then one command checks everything, as the CI does:

```
node --run check
```

`node --run format` formats scripts and stylesheets with the settings in `.prettierrc`.

| Path | Purpose |
|---|---|
| `index.html` | the page, loads the scripts in order |
| `js/config` | constants, colors and fonts, texts in both languages |
| `js/core` | small helpers and the sounds |
| `js/data` | games, figures, point values, dimensions of the scenes |
| `js/camera` | camera handling, camera setup and measurement |
| `js/game` | game state, shots and scoring, the loop |
| `js/scenes` | one file per kind of game |
| `js/render` | drawing of figures, backgrounds, effects and crosshairs |
| `js/ui` | menus, sidebar, input, the building blocks of the interface |
| `js/vendor` | [camera-pointer](https://github.com/Maik-0000FF/camera-pointer), the library that finds the corner marks and calculates the aim (MIT license) |
| `css` | appearance of menus, sidebar and looks |
| `assets` | icon and the pictures of the menu |
| `tests` | checks for game logic, translation and interface |

## Support

> If you enjoy Plink Arena, you can support its development:
>
> <a href="https://github.com/sponsors/Maik-0000FF">
>   <img src="https://img.shields.io/badge/Sponsors-Support_this_project-ea4aaa?style=for-the-badge&logo=github" alt="GitHub Sponsors">
> </a>
> &nbsp;
> <a href="https://ko-fi.com/maik0000ff">
>   <img src="https://img.shields.io/badge/Ko--fi-Buy_me_a_coffee-ff5e5b?style=for-the-badge&logo=ko-fi&logoColor=white" alt="Ko-fi">
> </a>

## License

GPL-3.0-or-later. See [LICENSE](LICENSE). The library in `js/vendor` is under the [MIT license](LICENSES/MIT.txt).
