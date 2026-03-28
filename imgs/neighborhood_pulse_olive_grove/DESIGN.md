# Design System Document

## 1. Overview & Creative North Star: "The Verdant Curator"
This design system moves away from the clinical, flat nature of standard web interfaces toward an editorial experience that feels grown, not manufactured. Our Creative North Star is **"The Verdant Curator."** 

We are abandoning the rigid "box-in-a-box" layout in favor of organic layering and intentional asymmetry. By utilizing a sophisticated palette of olive and moss, we evoke a sense of grounded permanence. The system breaks the "template" look by using exaggerated typography scales and overlapping surface containers, creating a digital space that feels like a high-end, tactile lifestyle journal.

---

## 2. Colors & Tonal Depth
The palette is rooted in nature, using olive tones to establish authority and warmth.

### Primary Palette
- **Primary (`#52621c`):** The core brand voice. Used for high-impact moments.
- **Secondary (`#50652a`):** A supportive deep moss for secondary interactions.
- **Tertiary (`#57603b`):** An earthen neutral for subtle accents.
- **Surface (`#fbfaf0`):** A warm, parchment-like off-white that prevents visual fatigue.

### The "No-Line" Rule
**Standard 1px borders are strictly prohibited for sectioning.** To define boundaries, use color shifts or spacing. A `surface-container-low` (`#f5f4ea`) card sitting on a `surface` (`#fbfaf0`) background provides all the definition a modern user needs. Lines create clutter; tonal shifts create elegance.

### The "Glass & Gradient" Rule
To add "soul" to the UI:
- **CTAs:** Use a subtle linear gradient from `primary` (`#52621c`) to `primary-container` (`#6a7c32`) at a 145-degree angle.
- **Overlays:** For floating navigation or modals, use `surface_container_lowest` (`#ffffff`) at 80% opacity with a `20px` backdrop-blur. This "frosted glass" effect ensures the UI feels integrated into the environment.

---

## 3. Typography: Editorial Authority
We use **Plus Jakarta Sans** exclusively. Its modern geometric shapes paired with the "Artisanal" vibe create a bridge between heritage and tech.

| Token | Size | Weight | Intent |
| :--- | :--- | :--- | :--- |
| **Display-LG** | 3.5rem | 700 | Hero headlines; use with tight letter-spacing (-0.02em). |
| **Headline-MD** | 1.75rem | 600 | Section headers; establishes a clear entry point. |
| **Title-SM** | 1rem | 600 | Card titles and prominent UI labels. |
| **Body-LG** | 1rem | 400 | Long-form reading; use a generous line-height (1.6). |
| **Label-MD** | 0.75rem | 500 | All-caps metadata or small auxiliary text. |

**Editorial Note:** Mix scales aggressively. Pair a `Display-LG` headline with a `Body-SM` caption immediately adjacent to it to create "Visual Tension"—a hallmark of high-end design.

---

## 4. Elevation & Depth: Tonal Layering
We do not use shadows to simulate height; we use the **Layering Principle.**

*   **Level 0 (Base):** `surface` (`#fbfaf0`)
*   **Level 1 (Sections):** `surface-container-low` (`#f5f4ea`)
*   **Level 2 (Cards):** `surface-container-lowest` (`#ffffff`)
*   **Level 3 (Pop-overs):** `surface-bright` (`#fbfaf0`)

### Ambient Shadows
If a floating element (like a FAB or Menu) requires a shadow, it must be an **Ambient Shadow**:
- `box-shadow: 0 20px 40px rgba(27, 28, 22, 0.06);`
- Use the `on-surface` color (`#1b1c16`) at very low opacity rather than pure black to keep the shadow "warm."

### The "Ghost Border" Fallback
If accessibility requires a container edge, use a **Ghost Border**: `outline-variant` (`#c6c8b6`) at 20% opacity.

---

## 5. Components

### Buttons
- **Primary:** Gradient from `primary` to `primary-container`. `xl` roundedness (`3rem`).
- **Secondary:** `secondary-container` (`#cfe99f`) background with `on-secondary-container` (`#546a2e`) text.
- **Tertiary:** No background. Bold text in `primary`. Use for low-priority actions.

### Cards & Lists
- **The Forbiddance of Dividers:** Never use horizontal lines to separate list items. Use `spacing-8` (2rem) of vertical white space or alternate backgrounds using `surface-container-low`.
- **Roundedness:** All cards must use `md` (`1.5rem`) or `lg` (`2rem`) corner radii to maintain the soft, organic aesthetic.

### Input Fields
- **Surface:** `surface-container-highest` (`#e4e3d9`).
- **Shape:** `sm` (`0.5rem`) roundedness.
- **Active State:** A 2px "Ghost Border" using `primary` at 40% opacity. No heavy outlines.

### New Component: The "Pulse Tag"
A signature component for this system. A small, `full` rounded chip using `primary-fixed` (`#d7ec95`) with a pulsing `primary` dot. Use this to highlight active neighborhood events or real-time data.

---

## 6. Do's and Don'ts

### Do:
*   **Use Asymmetry:** Offset images and text blocks by using the `spacing-10` or `spacing-12` tokens to create an editorial flow.
*   **Embrace White Space:** If you think a section needs more content, it probably needs more padding (`spacing-16`).
*   **Color as Information:** Use `secondary_fixed` for background elements that need to feel "calm" and `primary` for elements that need "action."

### Don't:
*   **Don't use 100% Black:** Use `on-surface` (`#1b1c16`) for all text to maintain the artisanal warmth.
*   **Don't use Default Shadows:** Standard CSS shadows are too harsh; always use the Ambient Shadow formula.
*   **Don't use Sharp Corners:** The minimum radius allowed is `sm` (`0.5rem`). Hard 90-degree angles break the "Verdant Curator" persona.