# Website Architecture

Information-first gym home page built with Next.js (App Router), TypeScript, and Tailwind CSS.

## Design Priority
1. **Readable information first**: Every section displays all of its content together in a solid warm-charcoal panel (`#1D1A17`) with concrete-grey borders (`#3D3731`), chalk off-white text (`#F4F0E8`), and one burnt-orange accent (`#E06A26`), all configured in `config/gym.ts`.
2. **Subtle 3D backdrop on desktop only** (`components/three/GymBackdropCanvas.tsx`): Uses only `three` and `@react-three/fiber`. Brightly lit concrete room with a short steel shutter opening at the hero, a subtle resting barbell accent beside Plans/Coaches, and resting steel photo-frame accents beside Photos/Reviews. The camera rests still inside each reading band and transitions smoothly only between bands.
3. **Pure HTML on phones & reduced motion**: Devices below `768px`, `prefers-reduced-motion`, or browsers without WebGL skip the 3D bundle completely and show the normal page with a convenient phone-only bottom bar (`Try One Day Free` + `WhatsApp`) that hides automatically while the trial form is in view.

## Key Files
- `config/gym.ts` — Name, logo, burnt-orange/charcoal palette, Delhi NCR sample address, explicit weekday/weekend timings, and all page copy.
- `data/sample.ts` — Key facts, 6 equipment zones, 3 membership plans (₹), 4 coaches, 5 photo placeholders, and 3 sample reviews.
- `components/HomeExperience.tsx` — Main page composition, desktop-only backdrop mount, lightbox state, and mobile bottom bar.
- `components/FlatHomeSections.tsx` — Solid panels for quick numbers, equipment, plans, adaptive coaches grid (works for any number of coaches), clickable photo grid, reviews, brand sign-off, free trial demo form, address/map/hours, and footer.
- `components/three/GymBackdropCanvas.tsx` — Lightweight rest-and-transition 3D background.
