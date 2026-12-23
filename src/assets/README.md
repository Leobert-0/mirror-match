# Arena placeholder art

## Item 10 · controls

The sliders icon in `index.html` is original inline SVG drawn for this project. Direction arrows and the close mark use system fonts. The settings panel and touch strip use CSS with the existing palette.

## Item 09 · combat feedback

Original inline speaker, waves and mute cross paths in `index.html`. The launch ring, impact marks and health effects use Phaser geometry. The short cues in `src/client/combat-audio.ts` use original pitch and timing presets with Web Audio sine and triangle oscillators. No external samples.

## Item 07 · skill controls

The skill template in `index.html` reuses the original lock. `src/ui/SkillTile.ts` reuses the Bolt path and adds original Hammer and Dart SVG paths drawn for this prototype. The traveling projectiles reuse the existing Phaser geometry scaled to their configured radii.

## Item 02 · shield.svg

Original SVG authored directly for this project on 2026-12-21. A stepped bronze rim surrounds a wooden shield. `BlockerView` draws the wake separately and sizes the shield from the configured diameter. The arrow is original Phaser geometry in `AimGuide`. Neither uses external artwork.

## Item 01 · river and heroes

Generated for this project on 2026-12-21 using the built-in OpenAI image generation tool. Both inputs were text only. No reference screenshot, character or external asset was supplied. The originals are replaceable presentation assets. Gameplay bounds live in `src/content/training.ts`.

## river.png

1672 × 941, opaque. Displayed across the full 1280 × 720 arena. Prompt used

> Create an original 16:9 widescreen full-bleed 2D RPG pixel art game level background, a sunny woodland river clearing for a duel. Environment ONLY, no characters, no interface, no lettering. Overhead 3/4 straight-down gameplay camera with NO horizon, NO perspective vanishing point. Exact layout, three horizontal stripes: upper 38% is a large flat sunlit grassy meadow clear all the way from left to right; middle 24% is a perfectly horizontal, straight blue river running edge to edge across the exact center; lower 38% is another equally broad sunlit grassy meadow. A mossy stone and dark cut-earth bank with thin bright foam runs the length of the waterline. Keep water open, luminous turquoise edges into a beautiful saturated azure blue center with clusters of small sparkling pixel ripples, a couple tiny lily pads at the margins. At the very TOP and BOTTOM edges only, frame with lush layered deep teal and emerald broadleaf treetop canopies, wildflowers, ferns, fallen ancient mossy stone shrine ruins, and a few pink flowering bushes in the corners. Keep the grassy playing lanes extremely open and clean across the entire width on both sides of the river with soft grassy texture, sparse little yellow and white flowers, gentle dappled patches of sunlight and leaf shadows. No objects in the two open lawns. Crisp distinctly visible chunky square pixels, cohesive handmade detailed 16-bit fantasy adventure tileset, beautiful deliberate pixel clusters, rich cool shadow palette and warm yellow-green grass, joyful, vibrant, charming. No bridge or paths, no buildings, no people, no creatures, no sprites, no symbols, no UI, no border. Wide landscape 16:9.

## Item 04 start screen and controls

The Play screen reuses the river background and the knight frame of the existing hero sheet. The lock and bolt are original inline SVG paths in `index.html`. The title, button arrows and diamond use system fonts and CSS.

## Item 03 effects

The bolt, segmented tail, impact marks and HP plates are original Phaser primitives drawn in `ProjectileView.ts`, `ImpactView.ts` and `HeroStatus.ts`. No additional art files are required.

## heroes.png

1774 × 887, transparent, two 887 × 887 frames. Frame 0 represents seat A and frame 1 seat B. The origins in `HeroView.ts` account for their asymmetric silhouettes. Prompt used

> A transparent background 2:1 wide game sprite sheet with exactly TWO distinct, adorable small fantasy hero pixel sprites, side by side. They are separate, placed in equal square cells at 25% and 75% of the width, perfectly aligned at the feet, same height. No lines between the cells. Each cell is one full body standing game character, front view turned VERY slightly toward the center in a ready pose. LEFT is a chibi silver knight with a chunky silver closed visor helmet with black slit and two bright white eyes, bold sapphire BLUE fluffy curved plume swept to the left and a windswept royal blue scarf, short blue cape and bright gold trim, silver gauntlets and boots. RIGHT is a chibi flame sorcerer with a huge crooked vermilion RED wizard hat with very wide brim and gold band, two glowing golden eyes in a mysterious dark shadow face and a short red-orange robe with gold trim, brown gloves and boots. Empty hands for both. Beautiful hand-pixeled 16-bit RPG sprites, large heads and small bodies, as if designed for a grid of just 36x36 pixels per character. Bold chunky visible square pixels, solid black-navy two pixel outlines, crisp bright highlights, deliberate hard-edged pixel clusters, bold iconic readable silhouettes. Absolutely no ground shadow or floor, no scenery, no swirls, no magic effects, no text, no frames, no UI, no weapon, no blurring. Keep entire bodies and accessories inside each cell. Transparent background.
