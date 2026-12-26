# GHAT RUSH

A free, browser-native 3D mountain racing game set on a fictional Western Ghats ghat road in India.

## Play
https://mkshprk.github.io/ghat-rush/

## Visual and rendering stack
- Three.js v0.170.0 (MIT), loaded from jsDelivr.
- WebGL with ACES filmic tone mapping, physically based materials, soft shadows, screen-space ambient occlusion, bloom and atmospheric sky.
- CC0 PBR asphalt, leafy-ground and weathered-rock textures from Poly Haven.
- CC0 rainforest HDRI for image-based reflections.
- Four real-scale CC0 GLB car models with animated wheel/steering clips, instanced rainforest canopy trees and broad-leaf understory.
- Sculpted mountain-valley terrain with separate grass/rock slope materials, waterfall meshes, roadside barriers, weather, rain particles and chase camera.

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
The GitHub Actions workflow in .github/workflows/pages.yml deploys the site to GitHub Pages on every push to main. The repository must use Settings → Pages → Build and deployment → Source: GitHub Actions.

No paid services, runtime servers, accounts or game downloads are required. Players need a modern browser and an internet connection because Three.js, CC0 models, PBR maps and the HDRI load from their respective CDNs.

## Asset licensing
All external vehicle, vegetation and Poly Haven assets are CC0 1.0. Full source links are in ASSET-CREDITS.md. Three.js is MIT; fonts are served by Google Fonts under their respective open licences.

## Performance
The road and terrain are single meshes, foliage uses instancing, repeated details share geometry/materials, and the renderer caps pixel ratio and shadow-map size. A desktop browser with a dedicated GPU is recommended. First load downloads several external assets, so the initial scene can take longer on a slow connection.
