# Native Android design

Use for native Android apps and Android mockups, not just mobile web. Apply the shared human brief, solid-colour identity, truthful states and review discipline. Prefer Jetpack Compose and Material 3 for greenfield work; preserve existing Views/Compose architecture in brownfield work.

## Foundation
- Define semantic colour roles (surface, onSurface, primary, onPrimary, error, outline, selected, disabled) and light/dark palettes. Map existing brand tokens rather than creating a second system. Dynamic colours are an opt-in design decision; verify contrast for each supported palette.
- Use dp for layout, sp for text, minimum 48 dp touch targets, system font scaling, logical start/end spacing, edge-to-edge insets and appropriate IME padding.
- Use solid tonal surfaces and restrained shapes. Never use Compose gradient brushes, Android gradient drawables, or baked gradient artwork. Do not infer a gradient from natural photographic lighting.
- Use navigation bar for a small set of top-level destinations, adaptive rail on wider windows, and persistent list/detail panes when appropriate. Preserve navigation state, support system Back and handle foldable posture without hiding tasks.
- Use standard semantics and state descriptions; meaningful icons need labels, decorative icons do not. Test TalkBack, Switch Access, font scaling, contrast, RTL, keyboard and reduced motion.

## State and transaction design
Model loading, empty, content, offline, stale, pending, failure and verified success explicitly. Preserve work across process recreation and connection loss. Avoid duplicate submissions; show uncertain payment state separately from failure and confirmed success. Explain permissions when relevant and provide a denial recovery path. Do not display sensitive data in notifications or previews by default.

## Compose reference
See [StatusScreen.kt](StatusScreen.kt) for a small native reference composable; integrate it into an existing Material 3 project and supply real state and callbacks. It is illustrative source, not a standalone Gradle application.

## Mockup contract
Deliver each Android screen as its own image, not a collage. Choose a consistent viewport and density, realistic status/navigation bars, safe areas and keyboard treatment. Design a connected journey with shared tokens and realistic data, then inspect each screen separately. Distinguish static mockups from implemented behaviour; never claim interaction tests on images.

## Verification
Run gradient_gate.py against the Android project root, review raster artwork manually, run the project's Gradle build, Android lint, Compose UI tests and accessibility checks, then inspect on an emulator/device at compact and expanded widths with large text and light/dark themes. Record evidence and human approval before release. Source scanning is not a Kotlin parser and cannot detect every constructed gradient or raster effect.
