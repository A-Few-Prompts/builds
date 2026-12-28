# Credits & Asset Attribution

All code, shaders, procedural alpine terrain, cabins, evergreen forest, frozen lake ice, volumetric sky/clouds, GPU snow simulation, and UI in **Frostvale** are original works created for this project using open-source libraries and licensed API-generated assets recorded below.

## Open-Source Libraries
- **Three.js** (`three`, MIT License) — Real-time WebGL2 3D rendering, post-processing, and glTF/skeleton animation loaders.
- **Vite** & **TypeScript** (MIT / Apache-2.0 Licenses) — Build tooling and static type checking.

## Generated 3D Character Assets (Meshy AI API v2)
Generated and locally bundled under `public/assets/characters/` (recorded in `assets-ledger.json`, total verified usage: **117 credits**, within the 250-credit assignment cap):
- **`explorer`** (`rigged.glb`, `idle.glb`, `walk.glb`, `run.glb`, `jump.glb`) — Realistic winter mountaineer/explorer in A-pose (`meshy-7.5` + `meshy-7`, auto-rigged with Mixamo-compatible humanoid skeleton + Walk, Run, Idle, and Regular Jump clips).
- **`ranger`** (`rigged.glb`, `idle.glb`, `walk.glb`, `run.glb`) — Realistic female alpine forest winter ranger (`meshy-7.5` + `meshy-7`, auto-rigged with Walk, Run, and Idle clips).
- **`woodsman`** (`rigged.glb`, `idle.glb`, `walk.glb`, `run.glb`) — Realistic bearded winter mountain guide (`meshy-7.5` + `meshy-7`, auto-rigged with Walk, Run, and Idle clips).

## Generated Environmental Audio Assets (ElevenLabs Sound Generation API)
Generated and locally bundled under `public/assets/audio/` (recorded in `assets-ledger.json`, total verified usage: **507 credits**):
- `wind_calm.mp3` — Gentle cold winter mountain pine breeze loop (`eleven_text_to_sound_v2`, 12s loop, 132 credits).
- `wind_blizzard.mp3` — Howling arctic blizzard snowstorm wind loop (`eleven_text_to_sound_v2`, 12s loop, 132 credits).
- `cabin_hearth.mp3` — Crackling timber cabin fireplace hearth loop (`eleven_text_to_sound_v2`, 10s loop, 110 credits).
- `step_1.mp3`, `step_2.mp3`, `step_3.mp3` — Individual dry winter snow boot crunch foley one-shots (`eleven_text_to_sound_v3`, 1.5s each, 51 credits total).
- `wind_gust.mp3` — Sudden localized snow wind gust whoosh (`eleven_text_to_sound_v3`, 3.5s, 38 credits).
- `lake_ice_creak.mp3` — Resonant frozen alpine lake ice creak/crack (`eleven_text_to_sound_v3`, 4.0s, 44 credits).
