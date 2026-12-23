<!--
SPDX-FileCopyrightText: 2026 Maik-0000FF
SPDX-License-Identifier: GPL-3.0-or-later
-->

# Security

## Supported versions

Only the latest state of the `main` branch receives security fixes.

## Reporting a vulnerability

Please do not open a public issue. Use **Report a vulnerability** on the **Security** tab of this repository, the report is visible only to you and the maintainer.

Helpful are the browser, the steps to reproduce it and what an attacker could achieve.

## What counts as a vulnerability

The game works on a live camera image. These are its promises, and breaking one of them is a vulnerability:

- The camera image never leaves the page. It is not stored and not sent.
- The camera is on only during a game, including its pause, and during the camera setup. In the menu and on the result page it is off.
- The game makes no network requests of its own and loads nothing from other places. The Content Security Policy in `index.html` makes the browser enforce this.
- Only settings and best scores are kept, in the storage of your browser.
