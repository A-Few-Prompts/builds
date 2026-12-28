# Credits and sources

## Assets

| Asset | Origin | Terms |
|---|---|---|
| Three winter characters, rigs and animation | Generated for this project with Meshy AI | Meshy says paid-plan users own what they generate and need no attribution [1] |
| 13 sound clips | Generated for this project with ElevenLabs | ElevenLabs says paid plans include a commercial licence, except for Beta Services [2] |
| Three.js 0.188 | three.js authors | MIT, see `node_modules/three/LICENSE` |
| Terrain, trees, cabins, rocks, textures, sky, shaders | Written in code for this project | Original |

Build tools: esbuild, glTF Transform, sharp and puppeteer-core. Blender was not used; props are generated in code.
Every paid call is listed in `assets/api-ledger.json`: 123 Meshy credits and 717 ElevenLabs credits.

## Methods

| Used for | Source |
|---|---|
| Sky lookup tables and multiple scattering | Hillaire 2020 [3] |
| Shelter from upwind terrain slope | Winstral, Elder and Davis 2002 [4] |
| Wind speed at which snow starts to drift | Li and Pomeroy 1997: dry snow averaged 7.7 m/s, mostly 4 to 11 m/s [5] |
| "Feels like" temperature | Wind chill index used in Canada and the United States since 2001 [6] |

1. https://help.meshy.ai/en/articles/9992001-can-i-use-my-generated-assets-for-commercial-projects
2. https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform
3. https://diglib.eg.org/handle/10.1111/cgf14050
4. https://scilit.com/publications/41a7c3d94a28d80b13c06cfbc3468339
5. https://scilit.com/publications/804a0cd2e731a83aa94fdede0ddd3b7c
6. https://www.canada.ca/en/services/environment/weather/severeweather/wind-chill-index.html

## Not verified

- The licence terms above were read as search summaries of the vendors' help pages, not as full contracts. The Meshy account's plan was not confirmed. Check both before commercial release.
- The wind chill coefficients come from general knowledge. The sources found confirm the index but did not show the formula.
- Papers 4 and 5 were checked from abstracts only. The code adapts their ideas and does not reproduce their equations.
- Melt, settling and refill rates were tuned by eye, not calibrated.
