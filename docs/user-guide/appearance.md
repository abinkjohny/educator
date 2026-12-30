# Appearance & Accessibility

educator supports three appearance modes so you can read, study, and trace algorithms comfortably in any lighting environment:

- **Light** — High-contrast bright surfaces suited for daylight and classroom projectors.
- **Dark** — Low-glare dark surfaces calibrated for extended evening study sessions.
- **System** — Automatically matches your operating system's light or dark preference and updates live when your OS setting changes.

## Switching Appearance Mode

- Use the **Light / Dark / System** segmented selector (`ThemeSwitcher`) to choose your mode explicitly. With keyboard focus, use the **Arrow**, **Home**, and **End** keys to move between options.
- Use the compact icon toggle (`ThemeToggle`) to flip directly between Light and Dark modes.
- Your preference is saved locally in your browser and stays synchronized across open tabs where supported.

## Accessibility Design

- **Contrast:** Every text colour is checked automatically on every surface against the WCAG AA target (4.5:1) in both Light and Dark modes. Small labels, such as `CUR` and board coordinates, are shown at full strength, and button text stays readable on hover.
- **Colour is never the only cue:** Algorithm states pair colour with text labels (`OPEN`, `CLOSED`, `PATH`, `S`, `G`, `WALL`), border styles (dashed, dotted, bold), and textures (diagonal hatch, cross-hatch, dot grid).
- **Reduced motion:** Enabling *Reduce Motion* in your operating system automatically minimizes transitions and animations across educator.
- **Keyboard focus:** Interactive controls provide visible high-contrast focus outlines (`:focus-visible`).
- **Keyboard scrolling:** When a table, pseudocode, code, or diagram panel is larger than its space, press **Tab** to reach it. Then scroll with the **Arrow** keys, **Page Up**, **Page Down**, **Home**, and **End**. Panels that fit are skipped.
