# APP ICON — The Shred Roadmap
 
Sources of the app icon (D160, D161). The icon is built from the sidebar logo mark (D154: sun and one open ridge line),
same geometry (`viewBox 0 0 205 204.83` in `js/views/shell.js`), scaled into a 512 × 512 tile.
Canvas: "SHRED — Fase 4 · ícone da app" (https://claude.ai/artifact/DZFAfMWuLR7q9CQNrNZRY5), round 1: options A–D
and the icons on an iPhone home screen.
 
## Option A — chosen (D161, 2026-11-23)
 
The sidebar logo as it is: dark tile `#111114`, red sun `#E5484D`, light ridge line `#D4D4DA`; the ground under the
ridge is filled with the tile colour so the sun sits behind the ridge. Mark scale 1.55 (centred), ridge stroke 10 in
mark units; small sizes (favicon) stroke 16.
 
Files in the repo (slice 4.10g):
- `icon-192.png`, `icon-512.png`: purpose `any`, transparent rounded corners (radius 22.37 %).
- `icon-maskable-512.png`: purpose `maskable`, full bleed, mark scale 1.3 (inside Android's 80 % safe circle).
- `apple-touch-icon.png` 180 px: full bleed, opaque (iOS rounds the corners itself).
- `favicon.png` 48 px: rounded corners, heavier ridge (stroke 16).
 
```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><clipPath id="t"><rect width="512" height="512"/></clipPath></defs><g clip-path="url(#t)"><rect width="512" height="512" fill="#111114"/><g transform="translate(97.12 92.78) scale(1.55)"><circle cx="110.5" cy="68.2" r="58" fill="#E5484D"/><path d="M3.5 200.4 L56 118.4 L86 150.4 L118 94.4 L156 146.4 L176 130.4 L201.5 200.4 L201.5 400 L3.5 400 Z" fill="#111114"/><path d="M3.5 200.4 L56 118.4 L86 150.4 L118 94.4 L156 146.4 L176 130.4 L201.5 200.4" fill="none" stroke="#D4D4DA" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/></g></g></svg>
```
 
## Option C — kept as the alternative (first chosen in D160, replaced by D161)
 
Red tile `#D83A40` (the app's filled red), white sun `#F2F2F4`, dark ridge line `#111114`. Same scale and strokes
as A. To switch, render the same five files from this source (same sizes, corners and maskable scale as A).
 
```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><clipPath id="t"><rect width="512" height="512"/></clipPath></defs><g clip-path="url(#t)"><rect width="512" height="512" fill="#D83A40"/><g transform="translate(97.12 92.78) scale(1.55)"><circle cx="110.5" cy="68.2" r="58" fill="#F2F2F4"/><path d="M3.5 200.4 L56 118.4 L86 150.4 L118 94.4 L156 146.4 L176 130.4 L201.5 200.4 L201.5 400 L3.5 400 Z" fill="#D83A40"/><path d="M3.5 200.4 L56 118.4 L86 150.4 L118 94.4 L156 146.4 L176 130.4 L201.5 200.4" fill="none" stroke="#111114" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/></g></g></svg>
```
 
Rendering used: `rsvg-convert -w <px> -h <px>` on the SVG (with `rx="114.5"` on the clip rectangle for the rounded
`any` icons and the favicon; mark scale 1.3 for the maskable icon).
 