---
name: "WordsCatcher Design System"
description: "Core UI/UX rules, design tokens, and components for WordsCatcher app."
---

# WordsCatcher Design System & UI Specification

## 1. Core Principles
* **Responsive Scaling:** Do not use hardcoded sizes (e.g., `width: 200`). Use the responsive metrics from `useDimensions` hook (`vw`, `vh`, `scaleIndex`).
* **Layouts:** Strongly prefer Flexbox with the `gap` property for spacing. Avoid `margin` unless absolutely necessary.
* **Typography Control:** OS-level font scaling must be disabled (`allowFontScaling={false}`). Font sizes are strictly controlled by the app's internal user settings (Small, Medium, Big) via Context to prevent UI breakage.
* **Centralization:** Colors, shadows, and typography variants must be defined in a single source of truth (Theme object/Context).

---

## 2. Design Tokens: Color Palette

### Base & Brand
* **Accent (Primary Brand):** `#DB6F00`
* **Accent Faded:** `#FADBAA`

### Light Theme
* **Background (Primary):** `#F7EAC3`
* **Surface (Pre-primary):** `#FBF4DF` (Used for cards, inputs, modals)
* **Text (Secondary):** `#1A1A1A`
* **Subtext (Pre-secondary):** `#686A6A`
* **Border:** `#E5D3A3`

### Dark Theme (Warm, Low-Contrast)
* **Background (Primary):** `#1C1A16`
* **Surface (Pre-primary):** `#2C2922`
* **Text (Secondary):** `#FBF4DF`
* **Subtext (Pre-secondary):** `#9E9B94`
* **Border:** `#3E3A31`

### Status & Feedback (Both Themes)
* **Success:** `#27AE60`
* **Success Faded:** `#D5F5E3`
* **Error:** `#E74C3C`
* **Error Faded:** `#FADBD8`

---

## 3. Shadows & Effects
* Use the `Shadow` component from `components/ui` when you need to implement a shadow. This component natively handles offsets properly.

---

## 4. Required Components (To Build)

### Base Elements (Atoms)
* `StyledText`: Master component listening to global Typography Context (allowFontScaling=false).
* `ScreenContainer`: Universal wrapper (Theme BG, insets, standard padding).
* `Divider`: Simple themed line (using background color, no margins).
* `Button`: Supports variants (primary, secondary, outline) and uses global Shadow.
* `Input`: Text field with bottom-border focus style.
* `Badge`: Pill component for counters/status.
* `RadioButton`: Composable element for settings & screen tabs. Buttons without shadow. Selected button changes color, rest transparent.

### Composed Elements (Molecules)
* `Select`: Faux-input triggering a BottomSheet/Modal for OS-agnostic dropdowns.
* `Modal` / `BottomSheet`: Reusable slide-up overlay using Surface color.
* `ProgressBar`: Animated bar using Accent/Success colors.
* `RadioTabs`: Segmented control using Flex `gap`.
* `TabButtons`: Custom stylized bottom nav buttons matching warm aesthetic.
