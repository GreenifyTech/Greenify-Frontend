# Greenify design audit against the Design System Architect & Design Director standard (v2.0)

Read-only audit of the tarball (frontend src, index.css, configs, docs). Not checked: rendered output, 320px, contrast ratios, dark mode on rendered screens, tests. Findings are from code reading and grep.

## CORRECTION (made after the first send, read this first)
Item 11 and the "spinners are invisible" claim below were overstated. `text-primary-600` does not exist in the theme, so the class produces no CSS, but Loader2 draws in currentColor and inherits the body ink. The auth-gate spinner (on a bg-white wrapper) therefore shows, in dark ink instead of indigo. Cosmetic, not broken. The PlantTips and PlantMedicines blocks are the real breakage (see the "Dead classes" section). Everything else is unchanged.

## What I found
- Good: one stack kept (React/Vite/Tailwind v4, lucide only). 17 semantic colour names, same names remapped under .dark. Crate Label palette is project-specific. :focus-visible ring defined once; reduced-motion handled; hard-offset tile-shadow reserved for home tiles and buy box; h1 on 28 of 29 pages; labels on most forms; loading states nearly everywhere; Arabic plural helper; Latin numerals via one currency helper.
- No token file for type, space, radius, elevation, breakpoints. Radius: 355 `rounded*` uses, 119 rounded-2xl, 90 xl, 52 lg, 52 full, plus bracket radii 2rem/2.5rem/3rem (21 uses) off any scale.
- Components: 39 files; no Button, Input, Select, Modal, Badge, EmptyState, Alert or Table component. The primary button class string is typed inline on every page; the input class string is copied. 19 files have disabled:, none define active.
- Focus: global ring fine, but 7+ inputs use `focus:outline-none` with a border colour change only; old pages use focus:border-emerald-500 and focus:ring-green-500.
- Two token sources: tailwind.config.js exists beside the v4 @theme block; fadeInUp defined in both.
- Dead classes: `primary-NNN` classes and `animate-bounce-subtle` are not defined: ProtectedRoute 1, AdminRoute 1, PlantTips 9, PlantMedicines 10, HomePlaceholder 1.
- Numerals: AdminOrders.jsx:133 uses `ar-EG` (Arabic-Indic digits); Profile.jsx:460 uses toLocaleDateString() with no locale; everything else forces Latin digits.
- Arabic type: no line-height rule (standard wants 1.6-1.8); letter-spacing zeroed only on headings; 27 `text-[10px]` and 9 `text-[11px]` are below 12px; 47 `tracking-*` and 40 `uppercase` uses apply to Arabic too (Profile 17, BouquetBuilder 11).
- Type scale: 10 sizes in use (xs to 6xl plus 2 arbitrary) vs the standard's named set.
- Old-design screens, off-token palette class counts: Profile 85 (547 lines), BouquetBuilder 67 (502 lines, plus raw hex #EF4444 #F472B6 #FACC15 #A855F7 #3B82F6 #64748b), Support 33 (+#0077b5), ForgotPassword 15, PlantTips 14, PlantMedicines 9, Terms/Privacy/Security 6 each. Not remapped, so they stay light-only.
- Decoration: PlantTips has blur-[120px] glows, blur-2xl orbs, shadow-2xl, a bounce animation, rounded-[3rem], an Unsplash photo with a glow behind it. PlantMedicines has a gradient, rounded-[3rem], shadow-2xl. ForgotPassword is a centred white card with a green shadow, a different identity from Login. Navbar backdrop-blur and dialog backdrop blur are minor.
- States: Cart has no in-page error state. AiDoctor has no empty/first-use state. Static pages need none.
- Hierarchy: Cart, Checkout, OrderDetail, OrderHistory, ProductDetails have 2 h1s; ForgotPassword has none.
- Dead file: HomePlaceholder.jsx ("architecture is currently under construction"), no route points to it.
- Home hero is built on a real idea (search first, proof tiles, hard shadows), not the generic centred hero. The risk is rounded-2xl everywhere, so the crate idea shows in only a few places.

## A. Ordered changes, most visible first
MUST CHANGE BEFORE A LIVE LINK GOES TO A COMMITTEE
1. PlantTips.jsx, PlantMedicines.jsx (public nav pages): dead primary-NNN classes leave hero and CTA blocks with no background and white text; plus PlantTips glow/blur/bounce. Rebuild with tokens, flat, no glow.
2. Profile.jsx (avatar menu, 547 lines, 85 off-token classes): swap slate/emerald/white for page/surface/line/ink/ink-soft/primary; remove uppercase+tracking on Arabic.
3. BouquetBuilder.jsx (in nav): same swap. Flower swatch hexes at lines 23-28 are product data: keep in one named constant as a recorded exception. Line 497 #64748b and the 25 bg-white uses go.
4. Support.jsx: token swap; LinkedIn blue is a brand mark, keep as recorded exception or use ink.
5. ForgotPassword.jsx: restyle to match Login (same card, radius, button).
6. Terms.jsx, Privacy.jsx, Security.jsx: token swap (linked from every footer).
7. Dark mode pass on items 2-6 after the swap.
8. Arabic line-height: `html[lang=ar] body { line-height: 1.7 }`, letter-spacing 0 under ar, no uppercase in ar (index.css). Check cards and tables.
9. AdminOrders.jsx:133 `ar-EG` to `ar-EG-u-nu-latn`; Profile.jsx:460 pass the same locale.
10. Cart.jsx: add an in-page error state with retry.
11. (Corrected) ProtectedRoute.jsx and AdminRoute.jsx: `text-primary-600` to `text-primary`. Cosmetic: spinner is dark ink now, not invisible.

SHOULD CHANGE
12. Delete tailwind.config.js (move the keyframe into @theme) and HomePlaceholder.jsx.
13. Radius tokens in @theme (4/8/16/full): inputs sm, buttons and cards md, modals lg. Replace rounded-[2rem/2.5rem/3rem] and most rounded-2xl. Check on screen before bulk replacing.
14. Extract Button (primary/secondary/ghost/danger, sm/md/lg, loading, disabled) and Input/Field; replace inline strings. Do before or with the swaps if the same files are touched.
15. Focus: remove focus:outline-none on the 7 inputs so the global ring shows.
16. Type tokens (--text-caption 12px etc.); raise every text-[10px]/[11px] to 12px.
17. Second h1 to h2 on Cart, Checkout, OrderDetail, OrderHistory, ProductDetails; add an h1 to ForgotPassword.
18. EmptyState and ErrorState components with message and recovery action; add AiDoctor first-use.
19. 40 small targets (h-6..h-9, icon size 12/14): 44px hit area on phone via padding.

INVISIBLE IN A DEMO
20. Spacing scale unenforced (py-2.5, py-3.5, gap-2.5). Lint rule or recorded deviation.
21. Active states, loading on every submit button, disabled-with-reason.
22. Hover shadow-lg/xl/2xl on cards with no border pairing; move to 4 elevation levels.
23. Backdrop blur on navbar and dialog: keep as a named exception or remove.
24. Admin dashboard pattern (stat cards + table): ask what decision it supports. Flag only.

## B. Which required documents are real work
Load-bearing: (1) token file with named radius, type, spacing scales, one file, extend the existing @theme (~40 lines); (2) direction statement + NOT-THIS list (docs/design-direction.md); (3) rendered state matrix for Button and Input only, after those components exist; (4) regression list, 10 lines (login, add to cart, COD checkout, seller create product, admin approve, language switch, theme switch).
Compliance only, skip: full audit report tables (this file is the record), reference set, decoration ledger, hierarchy map, QA checklist as a form (use items 1-24; but do one rendered pass at 320px, Arabic + dark, on the old screens), reuse log, decision records, changelog, separate foundation sheet, versioning.
Record as a deviation: Greenify was built before the standard existed (Dec 5 vs Dec 6).
