# GHAT RUSH

A free, browser-native 3D mountain racing game set on a fictional Western Ghats ghat road in India.

## Play
When GitHub Pages is enabled for this repository, the game is published at:
https://mkshprk.github.io/ghat-rush/

## Technology
- Three.js (MIT) from jsDelivr CDN
- WebGL 2 rendering with ACES tone mapping, physically based materials, soft shadows and bloom
- Procedural road, terrain, forest, weather, particles, HUD, AI racers and audio
- Public-domain / CC0 vehicle models where available

## Controls
- W / Up: accelerate
- S / Down: brake
- A / D or Left / Right: steer
- Space: handbrake / drift
- Shift: nitro
- C: camera mode
- R: reset to road
- Esc: pause

## Free deployment
The GitHub Actions workflow in .github/workflows/pages.yml deploys the site to GitHub Pages on every push to main. In the repository settings, choose **Pages → Build and deployment → Source: GitHub Actions** once if GitHub asks for the Pages source to be enabled.

No paid services, runtime servers, accounts, or game downloads are required. Players only need a modern browser and internet access for the Three.js CDN and the externally hosted CC0 vehicle models.

## Asset licensing
The Spectral GT RS asset is CC0 1.0 and is used as the default high-detail vehicle:
https://github.com/JaronKBragg7337/spectral-gt-rs

Additional optional CC0 model URLs are declared in src/game.js and may be used as alternate vehicle bodies. Asset links and license notes are documented in ASSET-CREDITS.md.

## Performance
The scene uses instanced foliage and repeated roadside props, a fixed render pixel-ratio cap, shadow-map tuning, and a single main render loop. For best results use a desktop browser with a discrete GPU.