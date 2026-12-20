# Design System

## Visual World

Quiet off-white paper surface (`#F7F6F2`) paired with crisp white elevated sheets (`#FFFFFF`), deep teal ink and primary actions (`#0E4D4E`), and warm amber/terracotta accents (`#8C3D07` on `#FDF5EA`) for shortfall and caution states. Built for cautious savers who need calm clarity rather than trading-app hype—zero trading graphs, zero confetti, and words paired with every colour state.

## Palette & Tokens

| Token / Role | Value | Usage |
|---|---|---|
| `--background` | `#f7f6f2` | Page canvas, subtle inset containers |
| `--card` / `--popover` | `#ffffff` | Elevated cards, dialogs, rehearsal frame |
| `--primary` | `#0e4d4e` | Primary buttons, display headings, focus rings, selection |
| Primary hover | `#0a3a3b` | Primary button hover state |
| `--foreground` | `#102a2b` | Body copy, card titles, primary numerals |
| `--muted-foreground` | `#465d5e` | Secondary copy, descriptions, captions |
| `--muted` | `#efece4` | Footer surface, subtle pill backgrounds |
| `--secondary` | `#eae6dc` | Secondary button fill, header divider |
| `--border` | `#ddd8cc` | 1px card, dialog, and section borders |
| `--input` | `#d5cfc1` | Rehearsal frame border, input borders |
| `--accent` / Teal badge | `#e5efe9` / `#b9d6d0` | Educational callouts, "Practice • fictional money" badge |
| Warm alert / Shortfall | `#8c3d07` on `#fdf5ea` (`#e6c7a3` border) | Shortfall gaps, retry hints, transfer check badge |
| `--destructive` | `#9f2d20` | Day 15 decline figure (`₹8,200 · down 18%`) |

## Typography

- **Display & Headings**: `Source Serif 4` (weights `500`, `600`)
  - Hero `h1`: `2.25rem` (`text-4xl`) to `3rem` (`sm:text-5xl`), `leading-[1.12]`, `tracking-[-0.025em]`
  - Section `h2`: `1.875rem` (`text-3xl`) to `2.25rem` (`sm:text-4xl`), `tracking-tight`
- **Body & UI**: `Public Sans` (weights `400`, `500`, `600`, `700`), `1rem`, `line-height: 1.6`
- **Numerals & Formulas**: `.tabular-nums` (`font-variant-numeric: tabular-nums`) on all rupee figures; `font-mono` for the `₹10,000 × 0.03 × 30 / 365 = ₹24.66` savings formula.

## Shape, Elevation & Layout

- **Radii**: `--radius: 0.75rem` (`12px`) on cards and dialogs; `8px` (`rounded-lg`) on buttons and inputs; `16px` (`rounded-2xl`) on hero figure; `rounded-full` on badges.
- **Elevation**: Flat tonal layering with `1px` `#ddd8cc` borders and subtle teal-tinted shadows (`0 2px 10px -4px rgba(16,42,43,0.08)` on cards; `0 8px 28px -10px rgba(14,77,78,0.14)` on rehearsal frame).
- **Layout**: Sticky translucent header (`max-w-6xl`, `px-4 sm:px-6`), 12-column desktop split sections, `max-w-[440px]` embedded mobile-first rehearsal card, and `#efece4` footer.

## Accessibility & Interaction

- `48px` minimum tap target (`min-h-[48px]`) on default `Button` and `Input`, `52px` on `size="lg"`.
- `2px solid #0e4d4e` `focus-visible` outline with `2px` offset.
- Words alongside every colour state (e.g., `down 18%`, `short of fee`, explicit labels).
