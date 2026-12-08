# Greenify: visual direction and NOT-THIS list

**Direction ("Crate Label").** _(Direction paragraph under revision: the owner rejected the anti-green framing on 8 Dec; the trade-led identity replaces it. What survives: tokens, components, real states, one h1, no glows or blurred orbs, no stock-photo decoration, no looping motion, no uppercase or letter-spacing on Arabic, rules and surfaces over shadow.)_ Greenify is a market stall for independent Egyptian nurseries, read in Arabic and English, in daylight and at night. The structural idea is a shipping crate with a printed label: flat paper surfaces separated by 1px rules, content on labels, and one hard offset shadow (the tile shadow) reserved for the few things that must feel like objects: home tiles and the buy box. Corners are small and square-leaning (4px inputs, 8px buttons and cards, 16px modals, full only for pills and avatars). Type is a grotesque for headings with a plain sans body, Arabic set in IBM Plex Sans Arabic with Reem Kufi headings, line height 1.7 in Arabic, Latin digits everywhere. Colour is indigo ink on warm paper, clay as the one accent, wheat and sprout only as small sticker marks (prices, stock, badges); status always carries a word or icon. Every screen, public, seller or admin, is the same crate: rules and labels first, shadow almost never.

**NOT-THIS (a screen that does any of these is rejected, with the screen it would have caught):**
1. No palette class from Tailwind's default ramps (gray, slate, emerald, green, red, primary-NNN). Tokens only. (Profile, BouquetBuilder, Support, ForgotPassword, Terms.)

   AMENDED by the owner, 8 Dec: green is back as the foundation of the palette, not an accent. The original "no green as a brand colour" was the architect's proposal, not his standard, and he overruled it: a plant shop named Greenify should suggest greenery and the trade. Palette, heading face, surface and texture treatment and imagery policy are open again and are being settled by a design pass (see docs/design-brief-greenify.md). Everything else in this list stands.
2. No glows, blurred orbs, gradients, glass or backdrop blur. Depth is a rule or the tile shadow. (PlantTips, PlantMedicines.)
3. No radius above 16px and no pill-shaped containers; nothing like rounded-[3rem]. (PlantTips, PlantMedicines, ForgotPassword.)
4. No looping or bouncing motion; motion is a 150ms response to an action. (PlantTips.)
5. No centred white card floating on the page as an entry screen; auth screens share the Login layout. (ForgotPassword.)
6. No icon in a tinted square above a heading, and no stock photo used as decoration. (PlantTips, PlantMedicines, Cart empty state.)
7. No uppercase or letter-spacing on Arabic, no text under 12px, no placeholder standing in for a label.
8. No screen-local button, input or card styling: use the shared component or add a variant first.
9. No shadow-lg/xl/2xl hover lift on cards; hover is a border or ink change.
10. No second h1, no "under construction" copy, no lorem or placeholder numbers.
