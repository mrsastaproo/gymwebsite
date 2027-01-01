# Iron Underground: 3D journey

One continuous camera journey through an underground gym, followed by normal HTML sections for the Free Trial form, Location, and Footer. Each scene is its own component and declarative scroll range in `config/journey.ts`.

## Scenes

| # | Scene | Section | What happens on scroll | Exit transition |
|---|---|---|---|---|
| 1 | Steel Shutter | Hero | Shutter rolls up, camera enters (built) | Walk in |
| 2 | The Drop | Facilities & key facts | Baked Rapier weights slam and stack (built). Facility names and counters appear beside them | **Gravity Flip**: weights lift off, room rolls 180° around centerline so Scene 3 stays upright |
| 3 | Load the Bar | Membership plans | Giant bending barbell (built). `1M` / `3M` / `12M` steps slide on bigger plate pairs + Compare modal | Outer 12M plate drops off and rolls; camera chases it |
| 4 | Spotlight Corridor | Trainers | Plate rolls down a dark tunnel (built). Overhead lamps flicker on with dust puffs, revealing alternating trainer cards | Plate hits a punching bag; brief swing past lens |
| 5 | Iron Gallery | Gallery | 5 steel frames hang on chains, weave and swing (built). Tap-safe click opens scroll-locked lightbox with Prev/Next | Dive through last frame onto lit concrete wall |
| 6 | Chalk Wall Finale | Reviews & brand reveal | Lit concrete wall, subtle chalk dust behind 3 sample reviews (built). Simple, well-lit brushed-steel & lime neon frame reveals the gym logo + full name (no kettlebell smash) | Clean cross-fade into normal HTML Free Trial form, Location & Footer |

Total scroll length (`1050vh`), Lenis smoothing (`lerp: 0.1`, `wheelMultiplier: 0.8`), and the single frame-rate independent 3D-only elastic spring are all tuned in `JOURNEY_SCROLL_CONFIG` inside `config/journey.ts`. HTML text, buttons, and the form stay rock-steady (no bounce).

Scroll-drawn SVG thread: hanging chains and bottom heartbeat line run through the 3D journey and reverse cleanly on scroll-back.

## Rules for every scene
- One shared fixed canvas; pauses when hidden, covered by modals, or once the normal HTML form section is reached.
- All text, prices, buttons, and forms are real HTML, readable at `360px` width.
- Every motion reverses cleanly on scroll-back (baked keyframes or deterministic math — zero live physics in production).
- Menu links and CTAs jump directly to their matching scenes (`Plans` → Scene 3, `Trainers` → Scene 4, `Gallery` → Scene 5, `Reviews` → Scene 6, `Free Trial` / `Location` → normal HTML sections).
- Lower quality on phones (`DPR 1.0`, reduced debris/particles). Full flat fallback for `prefers-reduced-motion` or no WebGL.
- Colours, brand name, optional logo image (`gymConfig.logo.imageUrl`), and all text come from `config/gym.ts`.
