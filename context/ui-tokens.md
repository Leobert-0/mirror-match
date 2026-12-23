# UI Tokens

The [design study](../design.md) owns the candidate palette, type, spacing and corner values in its YAML front matter. This file assigns them to UI roles. All visual values are **proposals** for review on actual devices. None are combat dimensions or approved brand values.

---

## How to Use

1. Pick the role by meaning. Use the same role in a Phaser overlay and its HTML equivalent.
2. Keep primitive values in one runtime token source once UI work starts. Export CSS variables only where HTML needs them. Keep the documented values synchronized.
3. Test contrast against the actual backing, including snow, bright impacts, pressed states and disabled overlays. A glow cannot supply the only contrast.
4. Follow [UI rules](ui-rules.md) and register the component and verified states in [UI registry](ui-registry.md).

## File Locations

| Proposed location | Purpose |
|---|---|
| `src/ui/tokens.ts` | Typed presentation values, roles and conversion to renderer colors |
| `src/ui/tokens.css` | Optional derived CSS properties for menus and focus states |
| `src/content/` | Balance and world geometry, kept separate from visual tokens |

No CSS framework or generation pipeline is required for the first prototype. Use the same source for the few values the prototype needs.

The prototype uses `src/ui/tokens.ts` for the shared palette. `main.ts` exposes it as CSS variables for `src/ui/arena.css`. Item 03 uses local cyan and rival coral for identity and bolt ownership. Solid pointed cores distinguish bolts from the open guide. The HP strip uses health and track, paired with a numeric value.

## Colour Usage Guide

| Semantic token | Design value | Approved use within this proposal |
|---|---|---|
| `surface.backing` | `colors.ink` | Opaque plate behind small text, projectile outline and keyline |
| `surface.panel` | `colors.panel` | Menu, results and tile face |
| `text.default` | `colors.text` | Labels and numbers on dark backing |
| `text.secondary` | `colors.muted` | Context and unavailable explanations |
| `action.fill` | `colors.primary` | Main action and active selection mark |
| `action.label` | `colors.ink` | Text on the main action |
| `focus.ring` | `colors.focus` | Keyboard outline separated by an ink gap |
| `aim.stroke` | `colors.aim` | Open local pointer over a dark border |
| `shot.local` | `colors.aim` | Solid outgoing core, distinct from an open arrow |
| `shot.incoming` | `colors.threat` | Incoming projectile with a segmented tail |
| `hp.fill` | `colors.health` | Remaining health only |
| `hp.track` | `colors.track` | Missing-health region with an outer border |
| `hp.warning` | `colors.primary` | Low HP fill and exclamation mark |
| `hp.loss` | `colors.text` | Recently lost HP behind the current fill |
| `skill.recovery` | `colors.primary` | Fill under remaining cooldown time |
| `impact.miss` | `colors.text` | Miss label beside the shooter |
| `impact.block` | `colors.text` | Short lateral spray where the shot ended |
| `impact.hit` | `colors.rival` | Cross and actual HP lost |

The compact arena enlarges the health plates up to 1.7× and clamps their centers inside the field. Dim scenery draws the river at 48% opacity over the backing. Actors, guides, HP and shots keep their original opacity.

## Typography Utilities

| Role | Front matter | Use |
|---|---|---|
| `type.outcome` | `typography.display` | Countdown and result heading |
| `type.action` | `typography.label` | Play, hotkey, menu and skill labels |
| `type.copy` | `typography.body` | Settings, help and error recovery |
| `type.value` | `typography.metric` | HP and cooldown with stable-width digits where supported |

Keep numbers upright in screen space. Size plates for the longest supported string. Allow text enlargement and localized wrapping. Scale HUD text against readable display size independently of world zoom.

## Spacing, Radius and Elevation

| Token group | Use |
|---|---|
| `spacing.xs`, `spacing.sm` | Icon-label gap, internal plate padding |
| `spacing.md`, `spacing.lg` | Adjacent controls and card insets |
| `spacing.xl` | Separation between action group and hero summary |
| `rounded.sm`, `rounded.md`, `rounded.pill` | Tile, card and horizontal movement pad respectively |
| `inset.safe` | Device safe area plus the relevant content gap on each edge |
| `target.touch` | Item 10 trial uses at least 48 CSS pixels per arena touch dimension with a 72 px lower strip plus safe insets. Physical checks pending. |
| `edge.keyline` | Proposed two display pixels with scaling review over bright surfaces |

### Z-index scale

Back to front, use scenery, actors, directional guides, projectile cores, limited impacts, hero plates, controls and modal overlays. Give each band a stable ordering. Clip decorative effects that interfere with a shot. Modal focus and input routing must follow the visible layer.

## Motion Tokens

| Role | Default proposal | Reduced motion |
|---|---|---|
| `motion.press` | Immediate contrast and short inset change | Immediate border change |
| `motion.launch` | Expanding ring for 160 ms | Off |
| `motion.recovery` | Skill strip fills from elapsed cooldown steps | Numeric timer alone |
| `motion.block` | Brief spreading fan | Single contact shape |
| `motion.hit` | Localized impact pulse | Static hit mark and HP change |
| `motion.result` | Short fade after result sealing | Immediate outcome |
| `motion.weather` | Sparse and low contrast | Off |

Aim rate, obstacle speed, shot travel, countdown, cooldowns and release timing come exclusively from the simulation. Avoid animation easing on a constant-speed sweep.

## Component Tokens

| Component | Recipe |
|---|---|
| HeroStatus | Backing, track and fill. Place value on its own backing with an identity label. Clamp fill to remaining HP divided by positive max HP. |
| AimGuide | Dark keyline, open aim stroke and empty interior. Keep launch point visible. |
| SkillTile | Panel, glyph, label and focus ring. On cooldown add a dark mask and remaining value. On phase lock use a lock and phase text. |
| MovePad | Horizontal pill, two direction marks and a thumb. Keep input bounds separate from decoration. |
| HeroSummary | Panel, readable portrait, name and optional rows sized from real loadout data |
| ResultPanel | Panel, outcome type, body copy and a single high-emphasis next action |

## Invariants

Keep state meaning stable across themes and both player views. Pair every essential color with shape, text, position or pattern. No raw palette literals in individual widgets. Update this file and the corresponding design values together when adopting a change.
