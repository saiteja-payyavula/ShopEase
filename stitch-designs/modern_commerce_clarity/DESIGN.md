---
name: Modern Commerce Clarity
colors:
  surface: '#f7f9fb'
  surface-dim: '#d8dadc'
  surface-bright: '#f7f9fb'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f4f6'
  surface-container: '#eceef0'
  surface-container-high: '#e6e8ea'
  surface-container-highest: '#e0e3e5'
  on-surface: '#191c1e'
  on-surface-variant: '#434655'
  inverse-surface: '#2d3133'
  inverse-on-surface: '#eff1f3'
  outline: '#737686'
  outline-variant: '#c3c6d7'
  surface-tint: '#0053db'
  primary: '#004ac6'
  on-primary: '#ffffff'
  primary-container: '#2563eb'
  on-primary-container: '#eeefff'
  inverse-primary: '#b4c5ff'
  secondary: '#565e74'
  on-secondary: '#ffffff'
  secondary-container: '#dae2fd'
  on-secondary-container: '#5c647a'
  tertiary: '#4b566a'
  on-tertiary: '#ffffff'
  tertiary-container: '#636e83'
  on-tertiary-container: '#ecf1ff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dbe1ff'
  primary-fixed-dim: '#b4c5ff'
  on-primary-fixed: '#00174b'
  on-primary-fixed-variant: '#003ea8'
  secondary-fixed: '#dae2fd'
  secondary-fixed-dim: '#bec6e0'
  on-secondary-fixed: '#131b2e'
  on-secondary-fixed-variant: '#3f465c'
  tertiary-fixed: '#d8e3fb'
  tertiary-fixed-dim: '#bcc7de'
  on-tertiary-fixed: '#111c2d'
  on-tertiary-fixed-variant: '#3c475a'
  background: '#f7f9fb'
  on-background: '#191c1e'
  surface-variant: '#e0e3e5'
  surface-card: '#FFFFFF'
  border-subtle: '#E2E8F0'
  text-muted: '#64748B'
  feedback-success: '#16A34A'
  feedback-danger: '#DC2626'
  focus-ring: '#93C5FD'
typography:
  display-hero:
    fontFamily: Plus Jakarta Sans
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  display-hero-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.015em
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  title-md:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 26px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.02em
  label-caps:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '700'
    lineHeight: 14px
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.5rem
  gutter-mobile: 0.75rem
  gutter-desktop: 2rem
  margin: 1rem
  margin-tablet: 2rem
  margin-desktop: 3rem
  space-2xs: 0.125rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
  space-2xl: 3rem
  space-3xl: 4.5rem
---

## Brand & Style

The design system embodies a modern, frictionless, and trust-forward retail philosophy. Crafted for high-conversion multi-platform commerce, it balances the inviting, tactile qualities of consumer storefronts with the disciplined clarity required for merchant administration, real-time inventory tracking, and mission-critical checkout pipelines.

The aesthetic fuses **Minimalism** with **Modern Tactile Refinement**:
- Crisp, intentional negative space ensures product imagery and merchandising take primary focus.
- Micro-interactions feature subtle, cushioned feedback transitions that communicate security and tactile reliability.
- Interfaces avoid extraneous decoration, relying instead on typographic hierarchy, deliberate vertical rhythm, and tinted depth layers to signal transactional status and interactive priority.
- Target audiences encompass discerning mobile-first retail consumers as well as operators handling high-density administrative inventories.

## Colors

The color palette centers around chromatic trust and functional feedback, built upon a high-contrast foundation:

- **Primary (`#2563EB`)**: Drives prime user intentions—such as primary purchase funnels, affirmative CTAs, checkout advancements, and active navigation indicators.
- **Secondary (`#0F172A`)**: Grounds structural anchors including navigation shells, deep-tone footer blocks, and high-impact administrative badges.
- **Tertiary (`#1E293B`)**: Serves as the primary typographic color, replacing harsh pitch-black with a softer slate hue to minimize eye strain across dense catalogs.
- **Neutral (`#F8FAFC`)**: Applied as the primary canvas wash, separating cards (`#FFFFFF`) from the root document without reliance on heavy outlines.

### Functional Roles & Accents
- **System Feedback**: `feedback-success` (`#16A34A`) validates order placements, in-stock alerts, and successful transactions. `feedback-danger` (`#DC2626`) indicates validation alerts, payment rejections, and inventory depletion warnings.
- **Surface Contrast**: Inactive states and secondary text rely on `text-muted` (`#64748B`), preserving an accessible 4.5:1 contrast against `#FFFFFF` and `#F8FAFC`.
- **Focus Indicators**: Every interactive control must provide an accessible `:focus-visible` offset ring utilizing `focus-ring` (`#93C5FD`) at a minimum 2px thickness with a 2px offset.

## Typography

The typography scale balances geometric friendliness with data density.

- **Display & Headings (Plus Jakarta Sans)**: Infuses promotional marketing copy, category banners, and storefront landing blocks with a modern, humanized geometric character. Rounded terminals foster warmth and accessibility.
- **Body & Administrative Elements (Inter)**: Deployed across transactional matrices, checkout fields, navigation ribbons, and back-office tables. Inter's tall x-height and standardized aperture preserve high legibility at micro sizes (11px–14px).
- **Tabular Numerals**: Form inputs, administrative financial columns, product pricing, and order metrics must specify `font-feature-settings: 'tnum'` to align numeric values predictably down multi-column layouts.

## Layout & Spacing

The structural layout utilizes an adaptive 12-column responsive fluid grid designed to bridge customer exploration and merchant efficiency:

- **Mobile Viewports (< 768px)**: 4-column layout with `0.75rem` gutters and `1rem` safe-area outer margins. Product feeds render in a strict 2-column grid. Form elements, checkout steps, and CTA groups collapse to single full-width stacks with minimum 48px touch targets.
- **Tablet Viewports (768px - 1024px)**: 8-column layout with `1.5rem` gutters and `2rem` margins. Product grids reflow dynamically between 2 and 3 columns depending on sidebar filter presence.
- **Desktop & Workstation (1024px+)**: 12-column grid constrained to a 1440px maximum viewport container with `2rem` gutters and `3rem` margins. Product catalogs display in 4-column configurations; administrative consoles convert to an anchored 260px fixed sidebar alongside dynamic fluid data grids.

Vertical cadence relies strictly on the `space-*` scale to maintain consistent density:
- Compact groupings (labels, price flags, micro-metadata) use `space-xs` to `space-sm`.
- Card internal paddings and standard form groupings mandate `space-md` to `space-lg`.
- Major page partitions, section boundaries, and checkout step progressions apply `space-2xl` to `space-3xl`.

## Elevation & Depth

Visual hierarchy uses tinted ambient shadows and layered white surfaces rather than heavy borders, reinforcing a clean, floating aesthetic:

- **Level 0 (Base Canvas)**: Background rendered in `neutral_color_hex` (`#F8FAFC`). Flat with no elevation.
- **Level 1 (Card & Product Baseline)**: Pure white `#FFFFFF` surfaces with subtle border tracing (`1px solid #E2E8F0`) and an ambient tinted drop: `box-shadow: 0 1px 3px 0 rgba(15, 23, 42, 0.04), 0 1px 2px -1px rgba(15, 23, 42, 0.04)`.
- **Level 2 (Hover States & Interactive Focus)**: Elevates interactive product cards, active table rows, and floating filters during interaction: `box-shadow: 0 10px 15px -3px rgba(15, 23, 42, 0.06), 0 4px 6px -4px rgba(15, 23, 42, 0.04)`.
- **Level 3 (Sticky Modules & Drawers)**: Applied to mobile bottom bars, sticky headers, and quick-view slide-overs: `box-shadow: 0 20px 25px -5px rgba(15, 23, 42, 0.08), 0 8px 10px -6px rgba(15, 23, 42, 0.03)`.
- **Level 4 (Modals & Critical Confirmations)**: Expresses top-level z-index prominence for payment sheets, modal prompts, and address book selectors: `box-shadow: 0 25px 50px -12px rgba(15, 23, 42, 0.16)`. Combined with a backdrop blur of `backdrop-filter: blur(4px)` over an ambient overlay (`rgba(15, 23, 42, 0.4)`).

## Shapes

The design system maintains a balanced **Rounded (`2`)** shape discipline, instilling modern softness without compromising layout efficiency:

- **Base Radius (`0.5rem` / `8px`)**: Applied to all default interactive elements, input text controls, standard buttons, dropdown menus, and standard dialog containers.
- **Large Radius (`rounded-lg` / `1rem` / `16px`)**: Defines product showcase cards, customer review modules, and modal containers.
- **Extra-Large Radius (`rounded-xl` / `1.5rem` / `24px`)**: Reserved for standout marketing banners, hero promo containers, and promotional drawer corners.
- **Pill Shaping (`full` / `9999px`)**: Exclusively reserved for status badge tags (e.g., "In Stock", "Sale"), filter chips, floating action badges, and cart count notifications.

## Components

### Buttons
- **Primary**: Background `#2563EB`, text `#FFFFFF`, font `label-lg`. Subtle hover shift to `#1D4ED8`, active compression down 1% scale. Focus ring: 2px `#93C5FD` with 2px offset.
- **Secondary**: Background `#0F172A`, text `#FFFFFF`. Hover state `#1E293B`. Applied to administrative actions, secondary flows, and dark-themed CTAs.
- **Outline**: Background transparent, border `1.5px solid #E2E8F0`, text `#1E293B`. On hover: surface shifts to `#F8FAFC`, border to `#CBD5E1`.
- **Ghost**: Background transparent, text `#64748B`. Hover state activates `#F1F5F9` surface with `#0F172A` text tone.

### Inputs & Floating Labels
- **Base Input**: Container height 48px to satisfy touch standards. Canvas `#FFFFFF`, border `1px solid #E2E8F0`, inner padding `space-md`. Text `body-md` in `#1E293B`.
- **Interactive States**: Hover shifts border to `#CBD5E1`. Active `:focus` shifts border to `#2563EB` paired with an ambient 3px `#93C5FD` glow.
- **Floating Labels & Leading Icons**: Leading icons set at 20px, anchored in `text-muted`. Floating labels transition from `body-md` placeholder to `label-caps` positioned at top: `space-xs` when populated.

### Cards & Merchandising Tiles
- **Product Card**: Background `#FFFFFF`, border `1px solid #E2E8F0`, radius `rounded-lg`, inner padding `space-md`. Aspect-ratio `4:5` product viewport with soft neutral fill (`#F8FAFC`). Hover lifts card to Level 2 elevation with a 200ms ease curve.
- **Admin Data Cards**: Flat Level 1 elevation, border `1px solid #E2E8F0`, header separator line in `#E2E8F0`.

### Chips & Badges
- **Status Pills**: Height 24px, radius full pill, padding `0.25rem 0.75rem`. Typography `label-caps`.
  - *Success*: Background `#DCFCE7`, text `#16A34A`.
  - *Danger*: Background `#FEE2E2`, text `#DC2626`.
  - *Neutral/Stock*: Background `#F1F5F9`, text `#475569`.
- **Interactive Filter Chips**: Border `1px solid #E2E8F0`, background `#FFFFFF`. Active selected state: background `#0F172A`, text `#FFFFFF`, border `#0F172A`.

### Lists & Data Tables
- **Storefront Lists**: Cart drawers and review lists feature separated cell items bounded by `1px solid #E2E8F0` dividers, with `space-md` vertical padding.
- **Admin Data Tables**: Column headers use `label-caps` in `#64748B` with a `#F8FAFC` background. Alternating rows provide hover highlight (`#F8FAFC`) with numeric values set to tabular figures.

### Checkboxes & Radio Controls
- **Form Selectors**: 20px dimension, radius 4px (checkbox) or circular (radio), border `1.5px solid #CBD5E1`. Active checked state activates `#2563EB` fill with a white centered check or dot icon.

### Contextual Navigation Bars
- **Mobile Bottom Bar**: Fixed bottom bar at 64px height, background `#FFFFFF` with Level 3 elevation. Five symmetric touch nodes (Home, Search, Wishlist, Cart, Profile) spaced evenly with 24px vector icons and micro `label-caps` titles. Active tab receives `#2563EB` fill.