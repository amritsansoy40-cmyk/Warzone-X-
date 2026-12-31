# WARZONE X — Consolidated Mobile 3D Shooter Prototype

This repository combines the latest files from `WARZONE_X_Mobile_Prototype(2).zip`. The older and newer archives contained the same four files; `index.html` and `style.css` were identical, while the newer archive supplied the updated `game.js` and `README.md`.

## Files
- `index.html` — app entry point
- `style.css` — responsive HUD and touch controls
- `game.js` — Three.js procedural 3D game

## Run / publish with GitHub Pages (Android-friendly)
1. Extract this ZIP on your phone.
2. Open your repository: https://github.com/amritsansoy40-cmyk/Warzone-X
3. Upload `index.html`, `style.css`, `game.js`, and `README.md` directly into the repository root (not inside another folder and not just as a ZIP). Replace old files if prompted.
4. Commit the changes.
5. Open **Settings → Pages**. Choose **Deploy from a branch**, branch `main`, folder `/(root)`, then Save.
6. Wait for deployment. The expected site address is https://amritsansoy40-cmyk.github.io/Warzone-X/ .

## Controls
**Mobile:** rotate to landscape; left side moves, right side looks; use FIRE, JUMP, VIEW, weapon switch and RELOAD buttons.

**Desktop:** WASD move, mouse look, left click fire, Space jump, V camera, R reload, 1/2/3 weapons, Esc pause.

## Current scope
This is a playable browser prototype using procedural geometry and Three.js loaded from a CDN. It is not a finished AAA commercial game and does not implement online multiplayer. A network connection is needed to load Three.js and Google Fonts. Performance depends on the device and browser.
