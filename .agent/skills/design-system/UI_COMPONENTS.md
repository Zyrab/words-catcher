---
name: WordsCatcher UI Component Guide
description: Documentation for the custom UI toolkit primitives and variants created for WordsCatcher.
---

# WordsCatcher UI Components Guide

This document standardizes the usage of our core UI primitives. These components dynamically respond to the global `SettingsContext` for themes and typography scaling.

## 1. `Container`
A generic structural wrapper that instantly applies the active `surface` background color, responsive padding, internal layout spacing, and depth (Shadows). It acts as the backbone for building Cards and Layout Blocks.

**Props:**
- `level` (string): Legacy prop mapping. Use `shadowLevel` instead.
- `shadowLevel` (string): Depth of native shadow (`none` | `low` | `medium` | `high`). Default is `medium`.
- `radius` (number): Border radius. Default `12`.
- `padding` (number): Inner padding inside the block.
- `gap` (number): Flex gap between child elements.
- `backgroundColor` (color): Override the background. Defaults to `colors.surface`.
- `items` (string): Controls Flexbox `alignItems`. Default is `center` (`center` | `stretch` | `flex-start` | `flex-end`).

## 2. `StyledText`
A typography primitive that maps raw text to the OS-agnostic typography scalar managed by `SettingsContext` (Small/Medium/Big). Instead of passing font sizes, pass the variant tag.

**Props:**
- `variant` (string): Base dimension key (`4xl` | `3xl` | `2xl` | `xl` | `lg` | `md` | `sm` | `xs`). Default `md`.
- `color` (string): Maps to `colors` object context strings (`text`, `subtext`, `accent`, `success`, etc.). Default `text`.

## 3. `Button`
Standardized touchable action. Fully integrates `<Icon>` and `<StyledText>`.

**Props:**
- `label` (string): Text inside the button.
- `variant` (string): Shape styling (`primary` | `secondary` | `outline`). Default `primary`.
- `size` (string): Scales padding and text (`sm` | `md` | `lg`).
- `leftIcon` (string): Standard icon name from `icons` registry to render on the left.
- `rightIcon` (string): Standard icon name from `icons` registry to render on the right.
- `loading` (boolean): Swaps content to an `ActivityIndicator`.

## 4. `Icon`
An `Image` wrapped vector utilizing native `tintColor` overriding for extremely fast and simple theming.

**Props:**
- `name` (string): Maps to local `assets/icons/` registry (e.g., `play_circle`, `settings`, `check_circle`).
- `size` (number): Scaled `vw` unit size multiplier.
- `color` (string): Resolves `tintColor`. Accepts raw hex or global token.

## 5. `RadioButton` (Formerly RadioTabs)
A customizable grouped segmented controller perfectly wrapping into the `Container` UI parameters.

**Props:**
- `options` (array): Arrays of objects `{ icon: string, color: string, label: string }` or plain strings.
- `value` (string): Current active selection.
- `onChange` (func): Callback passing the selected active string.
- `variant` (string): Maps the Container wrapper style (`primary` | `secondary` | `outline` | `surface`). Default `surface`.
