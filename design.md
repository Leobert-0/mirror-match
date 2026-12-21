---
version: alpha
name: arena-duel-design-study
description: Proposed visual direction for an original landscape projectile duel. The final title, art style and palette remain open.
colors:
  ink: "#101B2D"
  panel: "#192D43"
  text: "#F5FBFF"
  muted: "#C0D1E2"
  primary: "#FFD172"
  aim: "#61F2F7"
  threat: "#FF8D7A"
  health: "#8AE69B"
  track: "#25394B"
  focus: "#FFFFFF"
typography:
  display:
    fontFamily: "system-ui, sans-serif"
    fontSize: 36px
    fontWeight: 800
    lineHeight: 42px
  label:
    fontFamily: "system-ui, sans-serif"
    fontSize: 16px
    fontWeight: 700
    lineHeight: 20px
  body:
    fontFamily: "system-ui, sans-serif"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
  metric:
    fontFamily: "system-ui, sans-serif"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 22px
rounded:
  sm: 6px
  md: 12px
  pill: 9999px
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
components:
  play:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
  skill:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    typography: "{typography.metric}"
    rounded: "{rounded.sm}"
  hero-card:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    typography: "{typography.label}"
    padding: "{spacing.lg}"
  aim-guide:
    color: "{colors.aim}"
    outline: "{colors.ink}"
---

# Design

## Overview

**Look across the water and find the next opening.** The player should be able to see where they stand, where a cast will leave their hand and what could get in its way. In a still frame, the arrow should be easy to distinguish from a projectile already in flight.

The composition follows the supplied references. The front matter is a proposed visual study for prototype review. It assigns no final brand, font license, hero identity or world theme. [UI tokens](context/ui-tokens.md) maps the study to reusable roles. [UI rules](context/ui-rules.md) defines behavior.

---

## Reading the Three References

### 01 · Grassland duel

In `image(20261221-140630).webp`, a blue channel runs from edge to edge between green banks. A thin bright waterline and darker cut earth separate the surfaces. The two fighters occupy different horizontal positions. A bright arrow reaches diagonally from the lower hero, a luminous trail crosses the water, and a creature with a wake sits far to the right. Small health strips and values float above the action.

**Keep the readable crossing.** The eye can follow a shot from the lower bank across a single clear strip to the rival. Keep the banks visually quiet near the hero tracks. Give the blocker one solid contour and a short trailing cue that indicates travel. Its wake cannot extend the collision shape. A bar over the reference creature does not establish an obstacle health mechanic.

### 02 · Frozen duel

In `image(20261221-140640).webp`, grey-blue terrain, dark banks and light snow replace the grass. The channel stays bright turquoise. A translucent horizontal movement pad sits at the lower left. Four high-contrast ability tiles at the lower right show artwork and overlaid cooldown numbers. Silhouettes and afterimages overlap near the bottom. A time readout occupies the top center.

**Keep the same arena readable in another palette.** Use a dark keyline around a bright guide so it survives both grass and snow. Lower the contrast of weather and fading trails. A duplicate silhouette must read as an effect, never an additional combatant. Reserve the lower corners for future touch controls without covering either movement endpoint. Use the upper center for countdown and status. The clock in the reference leaves match duration open.

### 03 · Main menu

In `image(20261221-140704).webp`, a horizontal navigation strip spans a painted outdoor setting. The selected character appears in a tall panel on the right with a circular portrait, name, two rows of slots and a change action. The other side is crowded with actions and reward panels.

**Keep the player oriented.** Show a clear Play action on the left and a compact selected-hero summary on the right. Let the center reveal part of the arena the player will enter. Later, the summary can expose hero selection and a variable-length loadout. Keep the prototype free of speculative currencies, ads, chests and reward prompts. Neither the six visible slots nor the four skill tiles fix a system count.

The images show composition. Continuous automatic aim, obstacle behavior, phase restrictions and both clients' bottom perspectives come from the written rules. Do not infer clone abilities, progression, pause permissions or timer behavior from a single frame.

---

## Colors

| Role | Proposed treatment | Readability check |
|---|---|---|
| Arena | Matte grass and muted stone flank a cooler water band | A dark or light hero can stand anywhere on the track. |
| Local aim | Cyan open arrow with dark outline | Visible against snow, water, grass and impact light |
| Incoming shot | Warm, solid pointed core with short segmented tail | Recognizable by shape with saturation removed |
| Health | Green fill on a dark track with numeric HP and identity | A player can read remaining health in grayscale. |
| Menu and actions | Deep blue backing, warm primary action and light text | One obvious way to start a duel |

These are candidate roles. Use [token values](context/ui-tokens.md) for implementation experiments. A change in arena lighting should not require a different meaning for health or threat.

## Typography

Use a sturdy sans serif for prototype text. Reserve the largest weight for countdown and results. Keep HP, hotkeys and cooldowns compact and stable as digits change. Use a solid backing or keyline over moving art. Avoid ornament in numbers, action labels and small text. Final typography is open.

## Layout

### Landscape arena

The combat references are roughly widescreen. Each bank occupies about two fifths of the visible height, with a central band close to one fifth when its edges are included. Treat this as a composition study. The actual world dimensions and hitboxes belong to game configuration.

- Keep both banks fully visible in one fixed shot. Anchor hero feet to their own track and leave space above each for health and identity.
- Keep movement along the long axis of the screen. Preserve a clear corridor from every legal launch point across the water.
- Reserve top center for phase information. Keep auxiliary controls near a safe outer edge. Give touch controls a dedicated lower strip if corner overlays would hide a hero.
- On narrower displays, reduce decoration and fit the full world. On wider displays, extend only decorative scenery beyond the arena.

### Original concept to try

A ferry crosses between two grassy embankments. A small folded sail tilts with the direction of travel and straightens on reversal. The two placeholder fighters have different profiles, one in a short cape and the other with a wide brim. The local guide resembles an open kite frame. A released bolt is solid. A block produces a fan of spray at the hull, while a hit produces a short impact mark over the hero and a visible change in HP.

This is an optional art study. The first test can use simple flat shapes. Pixel art, drawn sprites and lightweight cartoon art remain viable.

## Elevation and Depth

Draw scenery first, then the obstacle and heroes, guide and projectiles, brief contact effects, identity bars and finally controls. Keep essential shot cores legible through effects. Use one contact shadow beneath a hero and a subtle water reflection if needed. Avoid parallax, screen shake or large light blooms that move the perceived aim point.

## Shapes

Use compact silhouettes, an open directional guide, a solid traveling shot and a blocker with a clear leading edge. Favor simple rounded panels for menus and stable square skill tiles. The movement pad can be a horizontal pill with left and right stops. No vertical stick travel.

## Components

| Component | Visual intent |
|---|---|
| Hero status | Identity marker and numeric health above a dark-backed fill |
| Aim guide | Starts at the release anchor and turns with the simulated angle |
| Skill tile | Original glyph, binding where useful, lock or numeric cooldown when unavailable |
| Menu portrait | Original silhouette framed separately from loadout details |
| Result | Strong outcome word, surviving or defeated pose, then next actions |

### Motion and sound

Plan idle, move left, move right, cast, hit, status, defeat and victory poses. Give each cast a clear release frame. Keep damage feedback shorter than the time it takes to hide the next threat. Offer distinct menu, countdown, launch, block, hit and result sounds, with independently adjustable music and effects. Reduced motion removes secondary flashes, snow and trails while retaining essential shot, obstacle and aim motion. Muted play must convey every outcome.

## Do's and Don'ts

- Do check the first glance, the leftmost and rightmost positions and a frame where several effects overlap.
- Do check the same moment in grass and ice palettes with audio muted and color removed.
- Do keep original designs and record asset provenance.
- Do not trace reference artwork, reuse character or ability art, reproduce a branded menu, or let a decorative cue imply a new rule.
- Do not let the size of a glow, sprite or touch target determine collision.
