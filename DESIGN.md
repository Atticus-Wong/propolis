---
version: alpha
name: Propolis Hive
description: >-
  Design system for Propolis — an AI Trust, Risk, and Security Management
  platform. Inspired by the resilience and structure of a beehive: warm
  honeycomb yellows, dense but organized information, and a product that seals
  trust like propolis seals a hive. Use ShadCN as the primary component library.
colors:
  primary: "#F2C744"
  primary-hover: "#E0B830"
  primary-active: "#C9A020"
  primary-muted: "#F2C74433"
  secondary: "#1A1C1E"
  tertiary: "#D97706"
  neutral: "#F7F5F2"
  surface: "#FFFFFF"
  on-surface: "#1A1C1E"
  error: "#DC2626"
  success: "#16A34A"
  warning: "#D97706"
  info: "#2563EB"
  dark-primary: "#F2C744"
  dark-primary-hover: "#F5D466"
  dark-primary-active: "#F2C744"
  dark-primary-muted: "#F2C74426"
  dark-secondary: "#E5E7EB"
  dark-tertiary: "#FBBF24"
  dark-neutral: "#111318"
  dark-surface: "#1E2028"
  dark-on-surface: "#F9FAFB"
  dark-error: "#EF4444"
  dark-success: "#22C55E"
  dark-warning: "#FBBF24"
  dark-info: "#3B82F6"
typography:
  headline-display:
    fontFamily: Inter
    fontSize: 36px
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: -0.025em
  headline-lg:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Inter
    fontSize: 22px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: -0.015em
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  body-sm:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.45
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: 0.01em
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: 0.02em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: 0.03em
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0em
  mono-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 11px
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: 0em
spacing:
  base: 4px
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  3xl: 48px
  gutter: 16px
  margin: 16px
rounded:
  none: 0px
  sm: 4px
  md: 6px
  lg: 8px
  xl: 12px
  2xl: 16px
  full: 9999px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#1A1C1E"
    rounded: "{rounded.md}"
    padding: "8px 16px"
    typography: "{typography.label-lg}"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "#1A1C1E"
  button-primary-active:
    backgroundColor: "{colors.primary-active}"
    textColor: "#1A1C1E"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
    typography: "{typography.label-lg}"
  button-secondary-hover:
    backgroundColor: "{colors.primary-muted}"
  button-tertiary:
    backgroundColor: "{colors.tertiary}"
    textColor: "#FFFFFF"
    rounded: "{rounded.md}"
    padding: "8px 16px"
    typography: "{typography.label-lg}"
  button-danger:
    backgroundColor: "{colors.error}"
    textColor: "#FFFFFF"
    rounded: "{rounded.md}"
    padding: "8px 16px"
    typography: "{typography.label-lg}"
  input-default:
    backgroundColor: "#FFFFFF"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
    typography: "{typography.body-md}"
    borderColor: "#D1D5DB"
  input-focus:
    borderColor: "{colors.primary}"
    borderWidth: "2px"
  input-error:
    borderColor: "{colors.error}"
    borderWidth: "2px"
  card-default:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
    padding: "{spacing.lg}"
    borderColor: "#E5E7EB"
  card-elevated:
    backgroundColor: "#FFFFFF"
    rounded: "{rounded.lg}"
    padding: "{spacing.lg}"
  dark-button-primary:
    backgroundColor: "{colors.dark-primary}"
    textColor: "#111318"
  dark-button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.dark-on-surface}"
  dark-button-secondary-hover:
    backgroundColor: "{colors.dark-primary-muted}"
  dark-input-default:
    backgroundColor: "#2A2D35"
    textColor: "{colors.dark-on-surface}"
    borderColor: "#374151"
  dark-input-focus:
    borderColor: "{colors.dark-primary}"
  dark-card-default:
    backgroundColor: "{colors.dark-surface}"
    borderColor: "#2E3140"
---

## Overview

Propolis — named after the resin bees use to seal and fortify their hive — is an AI Trust, Risk, and Security Management platform. The design language draws from the hive metaphor: **warm, precise, and trustworthy**.

The visual personality balances **institutional trust** (required by CISOs and compliance officers) with **structural clarity** (required by security engineers monitoring live agent activity). The beehive yellow signals vigilance and warmth without feeling alarming. The compact density reflects the data-rich nature of security operations without sacrificing readability.

**Brand personality**: Authoritative, precise, warm. Not sterile or cold — the honeycomb warmth grounds the product in human accountability. Not playful — this is a governance tool where stakes are real. The design should feel like a well-organized control room with warm lighting.

**Target audience**: CISOs, compliance officers, security engineers, and platform engineers who monitor and govern AI agent activity in production.

## Colors

The palette centers on **Honeycomb Yellow** (#F2C744) as the singular accent — a warm, distinctive color that evokes the propolis metaphor while maintaining sufficient contrast for interactive elements. All other colors are neutral or semantic, ensuring the yellow draws the eye only where action or attention is needed.

### Light Mode Palette

- **Primary / Honeycomb (#F2C744):** The brand accent. Used for primary actions, active states, and key highlights. Pairs with dark text (#1A1C1E) for WCAG AA compliance on interactive elements. Not used for body text or large fills.
- **Secondary / Deep Ink (#1A1C1E):** The default text color and structural anchor. Provides maximum readability on light surfaces.
- **Tertiary / Burnt Amber (#D97706):** A deeper, more serious amber for emphasis elements — warnings, secondary CTAs, and highlighted data points. Used sparingly to avoid competing with primary.
- **Neutral / Warm Stone (#F7F5F2):** Page background. Warmer than pure white to avoid clinical sterility while keeping high contrast with text.
- **Surface / White (#FFFFFF):** Card and container backgrounds. Pure white lifts content above the warm stone background.
- **Error (#DC2626):** Destructive actions, policy violations, blocked agent actions.
- **Success (#16A34A):** Verified actions, passing policy checks, active agents.
- **Warning (#D97706):** Anomalous behavior, pending approvals, risk flags.
- **Info (#2563EB):** Informational states, links, neutral highlights.

### Dark Mode Palette

- **Primary / Honeycomb (#F2C744):** Retains its warmth against dark backgrounds. Increases hover brightness to #F5D466 for better visibility.
- **Secondary / Cool Gray (#E5E7EB):** Light text on dark surfaces. Preserves readability without pure white glare.
- **Tertiary / Golden (#FBBF24):** A lighter amber that maintains warmth on dark surfaces where the standard tertiary would lose contrast.
- **Neutral / Deep Void (#111318):** Dark background. Not pure black — retains subtle warmth.
- **Surface / Charcoal (#1E2028):** Elevated surfaces and cards. Lifts content visually from the background.

### Color Usage Rules

1. **Primary yellow is for interaction, never decoration.** Use it for buttons, active states, focus rings, and key data highlights. Never use it for large background fills or body text.
2. **Always pair primary yellow with dark text.** Yellow on white fails contrast requirements. Yellow buttons must use #1A1C1E text.
3. **Tertiary amber is for emphasis, not action.** Use it for warning states, highlighted values, and secondary CTAs. It should never compete with the primary action.
4. **Semantic colors are reserved.** Red = error/danger, green = success/verified, amber = warning, blue = informational. Do not repurpose these for decorative or brand uses.

## Typography

**Inter** is the workhorse, providing excellent readability at compact sizes — critical for dashboards dense with labels, status indicators, and data tables. **JetBrains Mono** handles all code, identifiers, agent IDs, and technical data that require monospaced alignment.

- **Headlines:** Inter Bold (700) and Semi-Bold (600) for clear hierarchy. Display headlines are reserved for the top of each page view. Use headline-md for section headers.
- **Body:** Inter Regular (400) at 14px for the default body size. This compact default supports the data-dense nature of the product. Use body-lg (16px) only for introductory or long-form content areas.
- **Labels:** Inter Medium (500) with slightly increased letter spacing. Labels are used for button text, form labels, tab names, status badges, and section headers — the connective tissue of the UI.
- **Mono:** JetBrains Mono for agent IDs, reasoning traces, code snippets, log entries, and any content where character alignment matters. Never use monospace for body text or labels.

### Type Scale

| Token | Size | Weight | Use |
|-------|------|--------|-----|
| headline-display | 36px | 700 | Page titles, hero headings |
| headline-lg | 28px | 600 | Section titles |
| headline-md | 22px | 600 | Card titles, subsections |
| body-lg | 16px | 400 | Introductory text, descriptions |
| body-md | 14px | 400 | Default body, table cells, form text |
| body-sm | 13px | 400 | Metadata, secondary info, captions |
| label-lg | 14px | 500 | Buttons, form labels |
| label-md | 12px | 500 | Badges, tags, tab labels |
| label-sm | 11px | 500 | Micro-labels, status indicators |
| mono-md | 13px | 400 | Agent IDs, code inline |
| mono-sm | 11px | 400 | Log traces, timestamps |

## Layout

The layout follows a **Sidebar + Content** model optimized for security dashboards. A persistent left sidebar provides navigation; the main content area uses a grid-based layout with cards.

**Compact density** is the default. The 4px base unit keeps spacing tight — critical for dashboards that show many agents, actions, and verification states simultaneously. Cards and containers use 16px internal padding (not 24px) to maximize visible information per viewport.

### Grid

- Desktop: Fixed sidebar (240px) + fluid content area with max-width of 1440px
- Content grid: 12-column grid with 16px gutters
- Mobile: Single column, sidebar collapses to bottom nav

### Spacing Scale

| Token | Value | Use |
|-------|-------|-----|
| xs | 4px | Icon gaps, inline spacing, micro-adjustments |
| sm | 8px | Tight element spacing, badge padding |
| md | 12px | Component internal padding, button vertical padding |
| lg | 16px | Card padding, section gaps |
| xl | 24px | Section margins, larger card padding |
| 2xl | 32px | Page-level spacing, between major sections |
| 3xl | 48px | Top-level page margins |

## Elevation & Depth

Elevation uses **subtle tonal shifts** rather than heavy shadows. This maintains the warm, grounded feel while still creating clear visual hierarchy.

### Light Mode

- **Level 0 (Base):** Warm stone background (#F7F5F2) — the page surface
- **Level 1 (Cards):** White surface (#FFFFFF) with a 1px border (#E5E7EB) — lifts content above the base
- **Level 2 (Elevated):** White surface with a subtle shadow (`0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.06)`) — modals, dropdowns, tooltips
- **Level 3 (Floating):** White surface with a stronger shadow (`0 4px 16px rgba(0,0,0,0.12)`) — popovers, action menus

### Dark Mode

- **Level 0 (Base):** Deep void (#111318) — the page surface
- **Level 1 (Cards):** Charcoal (#1E2028) with a 1px border (#2E3140) — lifts content
- **Level 2 (Elevated):** Charcoal with subtle glow (`0 1px 3px rgba(0,0,0,0.3), 0 1px 2px rgba(0,0,0,0.2)`)
- **Level 3 (Floating):** Charcoal with stronger shadow (`0 4px 16px rgba(0,0,0,0.4)`) and a 1px top border of #F2C74433

## Shapes

The shape language is **functional and precise** — small border radii that feel modern and engineered without being clinical. The beehive metaphor extends to hexagonal accent shapes (used sparingly in decorative/icon contexts only), but all interactive elements use small radii for clarity.

- **Buttons, inputs, badges:** 6px radius (md) — slightly softened but tight
- **Cards, containers:** 8px radius (lg) — clean containers
- **Modals, dialogs:** 12px radius (xl) — a touch more softness for overlays
- **Chips, pills, avatars:** full radius (9999px) — for status indicators and tags

**Hexagonal accents** may appear in branding, logos, and decorative illustrations only — never in functional UI elements.

## Components

### Buttons

- **Primary:** Honeycomb yellow background (#F2C744) with dark text (#1A1C1E). Used for the single most important action per view — e.g., "Approve Action", "Register Agent".
- **Secondary:** Transparent background with ink/dark-gray text, subtle border. Used for secondary actions — e.g., "Cancel", "View Details".
- **Tertiary:** Burnt amber background (#D97706) with white text. Used for emphasis CTAs that are not the primary action — e.g., "Investigate".
- **Danger:** Red background (#DC2626) with white text. Used exclusively for destructive or blocking actions — e.g., "Revoke Credential", "Block Agent".
- **All buttons** use the `label-lg` typography token (14px, weight 500) with `rounded: md` (6px).

### Input Fields

- Default: White background, 1px #D1D5DB border, 6px radius
- Focus: 2px honeycomb yellow border (#F2C744)
- Error: 2px red border (#DC2626) with red helper text
- Labels above inputs use `label-md` (12px, weight 500)

### Cards

- Default: White background, 1px #E5E7EB border, 8px radius, 16px padding
- Interactive (hoverable): Same as default, with a subtle shadow on hover
- Status cards may include a left border accent in the semantic color (green = active, yellow = pending, red = blocked)

## Do's and Don'ts

- **Do** use Honeycomb Yellow (#F2C744) only for the single most important action per screen
- **Do** maintain WCAG AA contrast ratios (4.5:1 for normal text, 3:1 for large text) in both light and dark modes
- **Do** use JetBrains Mono for all agent IDs, reasoning traces, log entries, and code content
- **Do** use compact spacing (4px base) — this is a data-dense security tool, not a marketing site
- **Do** use semantic colors (red/green/amber/blue) exclusively for their intended meaning
- **Do** design for both light and dark modes from the start — security engineers often work in dark mode
- **Don't** use primary yellow for decoration, backgrounds, or large fills — it is an action color only
- **Don't** use primary yellow for text on white/light backgrounds — contrast is insufficient
- **Don't** mix more than two font families on a single screen (Inter + JetBrains Mono is the only valid pairing)
- **Don't** use more than three font weights on a single screen (400 regular, 500 medium, 600/700 semi-bold/bold)
- **Don't** use large border radii on functional elements — save rounded/pill shapes for chips and tags only
- **Don't** use heavy drop shadows — Propolis uses tonal elevation, not deep shadows
- **Don't** introduce new colors outside the defined palette without updating this document
- **Don't** use hexagonal shapes in functional UI — hexagons are for branding and illustration only
- **Don't** sacrifice readability for aesthetics — if a tradeoff is needed, always prioritize clarity for security-critical data
