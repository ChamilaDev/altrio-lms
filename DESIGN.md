# Altrio LMS — design

Calm, light product UI with a confident violet brand. Dense but breathable, like a good admin tool. Deep purple is used for one hero surface per screen (sign-in panel, fee summary, student "continue" hero), never for whole pages.

## Colour (all in `design-system/globals.css`)
| Token | Hex | Use |
|---|---|---|
| bg | #f6f5fb | app background |
| surface | #ffffff | cards, sidebar, top bar |
| sunken | #f3f1f9 | table header, segmented bg, inputs on cards |
| hover | #efecf7 | hover fill, progress track |
| line / line-2 | #e9e6f2 / #dcd7ea | borders / input + secondary button borders |
| ink / ink-2 / ink-3 / ink-4 | #1b1630 / #4b4566 / #6b6585 / #a19bb8 | text; ink-4 decorative only |
| brand | #6d28d9 | primary buttons, active nav, links, bars |
| brand-hover | #5b21b6 | |
| brand-2 / brand-3 | #8b5cf6 / #c4b5fd | chart accents, gradients, text on deep |
| brand-soft / brand-line / brand-ink | #f1ebfe / #dccdfb / #5b21b6 | active nav bg, soft buttons, violet tags |
| deep / deep-2 | #1e1240 / #2d1b5e | hero panels |
| green, amber, red, blue, teal | with `-bg` pairs | status tags only |

Status meaning: green = paid / active / correct, amber = due / pending / draft, red = overdue / inactive / wrong, blue = upload / revision, teal = O/L / team, violet = batch / quiz, neutral = info.

## Type
- **Outfit** 500/600/700 for headings, KPIs, logo. **DM Sans** 400–700 for UI. Base 14.5px / 1.5.
- Page title (`text-h1`) 28/1.2 600 −0.02em · section title (`text-h2`) 19/1.3 · card title (`text-h3`) 16/1.35 · KPI 30/1.1 tabular · small 13 · micro 12 · group label 11 uppercase 0.08em ink-4.
- Numbers use `tabular-nums`.

## Layout
- **App shell**: sidebar 248–260px (white, right border) + main. Top bar 64px (title, search with ⌘K hint, bell, primary action). Page padding 28/32/48, section gap 24.
- **Sidebar**: logo (violet rounded square with open-book icon + "Altrio" + small "LMS" tag), workspace switcher card, nav items 40px radius 10 (active = brand-soft bg, brand-ink text, count pill turns brand), group label "Manage", a small card near the bottom (storage for teachers, streak for students), user row.
- **Cards**: white, 1px line, radius 16, shadow-xs. Card header 16/20 padding with bottom border.
- **Tables**: separate borders, sunken header 12px ink-3, rows 12/16 padding, hover #faf9fd, last row no border.
- **Grids**: KPI rows 4–5 columns; content 2 columns (≈1fr + 340px side column on student pages).

## Components
- Buttons: 40px radius 10 (sm 32/8, lg 48/12). Primary brand → hover brand-hover; secondary white + line-2; ghost; soft (brand-soft / brand-ink). Press scale .98.
- Icon button 38px radius 10.
- Tags 22px radius 6, 12px 600. Chips 32px pill; selected = ink bg, white text. Segmented control on sunken with white active pill.
- Inputs 40px radius 10, line-2 border, brand focus ring (3px brand-soft halo). Labels 13px 600.
- Switch 36×20, brand when on. Checkbox 18px radius 5, brand fill with white check.
- Avatars: initials on a soft colour pair from data.
- Progress bar 6px track hover, brand fill, grows from left on mount.
- Dialog: white, radius 20, shadow-pop, scrim rgba(27,22,48,.4); 480–560px wide.
- Toast: ink background, white text, check icon, bottom centre, 2.4s.
- Course cover: solid colour from data + big formula glyph (Outfit 700, 20–35% opacity) + level tag.

## Motion (`design-system/motion.ts`)
- Page sections fade up 12px, 0.45s, staggered 50ms (`rise`, `stagger`).
- Cards: hover lift −2px + shadow (`lift`), 0.2s.
- Bars and progress rings grow on first view (1s, ease [0.2,0.8,0.2,1]).
- Dialog/toast pop (scale .98 → 1, 0.25s). Lists use `layout` when items are added/removed/filtered.
- `<MotionConfig reducedMotion="user">`; with reduced motion nothing moves and everything is visible.
- Animate only transform and opacity.
