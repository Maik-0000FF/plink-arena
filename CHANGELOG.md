<!--
SPDX-FileCopyrightText: 2026 Maik-0000FF
SPDX-License-Identifier: GPL-3.0-or-later
-->

# Changelog

All notable changes to Plink Arena are listed here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.3.0] - 2026-12-29

### Added

- The open list of the crosshairs and of the illumination shows a preview of the entry under the pointer, also with the arrow keys

### Changed

- **Calibrate lens** shows what to prepare, which directions are done and what to do with the result. Size and shape of the screen can be set there as well
- The sidebar of the camera setup is ordered by workflow and fits a window 1080 pixels high without scrolling, technical values are under **Details**
- The corner marks drawn into the camera image are green instead of red
- The guide to the exposure explains how to turn off the autofocus as well
- camera-pointer 0.2.1: finds strongly curved screens, follows the marks better when the brightness changes, and gives the camera its own exposure back more reliably
- The test pattern and the target of the camera setup are gray while the camera controls the exposure itself. Black led to long exposures
- The ring around a dot of the test pattern gets thicker with a larger error, and trial shots have a dark rim
- The crosshair is drawn below the corner marks. Above them it moved the place the camera finds
- While measuring the aiming error a thin cross with long arms shows where the camera points. It and the error arrows lie below the marks and dots. Crosshairs and trial shots are on the target, **T** switches to it
- The security policy of the page no longer allows inline styles, the game does not need them

### Fixed

- The sidebar of the camera setup no longer jumps when a hint appears
- Holding **Esc** no longer leaves more than one level
- An open list closes when the page scrolls or the window changes its size, before it stayed behind
- The slider of the curve radius offers only what fits to the diagonal, before a smaller radius was raised without a word
- Without the camera, lengths in millimeters are right in fullscreen at any zoom
- Knockdown Range: every order of the distances has the same chance
- When the browser refuses fullscreen, the settings say so
- Pixel Invasion has the same pace on every screen. Before, high waves were slower than meant, most of all on slow screens, so best results are a little harder to beat now. The formation takes at most 60 steps per second
- Pixel Flight: leaving birds fly the same way on every screen, and the part of a bird that the grass hides cannot be hit any more
- Pixel Flight: every bird of a flock starts steeply, before the later ones often turned at once
- Pixel Invasion: a ship that is flying past stays when a new formation comes, and can still be hit
- The glow of the crosshairs has the same width on every screen and at every sharpness. Before, it got narrower with a higher pixel density. The same goes for the shadows in the scenes and for the blurred forest, clouds and meadow
- Ring Target, Texas Star and Free Practice start faster on large screens, the forest behind them is blurred once as a whole. It is sharper now
- The shadows of the stand of the Texas Star and of the wooden frame grow with the window like the scene itself
- A miss ends a series of hits, the tone starts at the bottom again

## [0.2.0] - 2026-12-23

### Added

- Trial with the mouse: all games can be tried without a camera, best results do not count
- A security policy in the page: the browser refuses to send anything
- Preview picture and description for shared links

### Changed

- Settings and best scores are stored under names of their own, because pages of the same address share one storage. Existing values are taken over

## [0.1.0] - 2026-12-23

First version.

### Added

- Ten games: Shooting Gallery, Outer Space, Pixel Maze, Pixel Invasion, Pixel Flight, Texas Star, Knockdown Range, Running Target, Ring Target and Free Practice
- Aiming with any webcam and four marks in the corners of the playing field
- Guided camera setup with a test pattern, lens calibration and latency measurement
- Fifteen crosshairs, four illumination settings and adjustable smoothing
- Iron sights with two parts that have to be lined up on Hard
- Two looks, three difficulty levels and fine-tuning
- Sounds and music generated in the browser
- The game pauses when the camera is unplugged and goes on once it is back
- English and German

[Unreleased]: https://github.com/Maik-0000FF/plink-arena/compare/v0.3.0...HEAD
[0.3.0]: https://github.com/Maik-0000FF/plink-arena/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/Maik-0000FF/plink-arena/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/Maik-0000FF/plink-arena/releases/tag/v0.1.0
