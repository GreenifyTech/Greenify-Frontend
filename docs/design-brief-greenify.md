# Greenify: design brief

You are designing the visual identity and the two most visible screens for a live product. You cannot open the code, so everything you need is here. If something is missing, ask rather than assume.

## The product

Greenify is an online market for independent plant nurseries in Egypt. Small growers list plants, seeds and care products; buyers browse, build a cart and pay cash on delivery. It is a graduation project for Helwan National University (Business Informatics) that is being taken seriously as a real shop: real catalogue, real seller and admin screens, real orders.

It runs in two languages, Arabic and English, with full right-to-left layout, and in light and dark mode. Buyers, sellers and admins use the same product. There is also a plant symptom checker: the visitor describes what is wrong with a plant, in either language, and gets a diagnosis and what to do about it.

The audience is an Egyptian committee and, after that, ordinary home gardeners. It has to look like a business that sells plants, not like a student project and not like a generic SaaS dashboard.

## What the owner asked for, in his words

The identity should come out of the name. Greenify should suggest greenery, growing things, plants, the trade itself. His verdict on the version he was shown: clean, but no identity. He is not asking for the system to be thrown away. He is asking for the system to have a face. A plant shop should look like a plant shop.

## What exists now, and why it failed

The current build is a deliberate anti-cliché direction: indigo ink (#3a2db8) on warm paper (#f6f4f0), flat surfaces separated by 1px rules, content set on small labels, hard offset shadows reserved for a few objects, small corners, no green anywhere. Green was banned on purpose to avoid the obvious plant-shop look.

It is disciplined and legible, and it reads like a well-set document or a stationery catalogue. It has no warmth and no trade in it. The anti-cliché rule went too far: avoiding the cliché removed the subject. That decision is reversed.

## Fixed. Do not redesign these.

- One token system: colours, radius, type and spacing scales all come from named tokens, and every screen uses the shared components (button, field, empty state, error state). No screen-local styling.
- Real states everywhere: loading, empty, error with retry, disabled, and a first-use state for the symptom checker.
- One h1 per screen, then h2. Correct heading order.
- Arabic: line-height 1.7, no uppercase, no letter-spacing. Latin (Western) digits in both languages. Proper RTL, no mirrored icons where it would confuse.
- No glows, no blurred orbs, no gradients as decoration, no looping or bouncing motion. Motion is a 150ms response to an action.
- No stock photography used as decoration. No placeholder numbers or fake social proof.
- Must hold at 320px wide, in both languages, in both themes.
- Accessibility: body text at least 12px, 4.5:1 contrast for text, visible focus ring, 44px touch targets on phones.

## Open. This is yours.

- The palette: green as the foundation, with whatever supporting colours the identity needs.
- The heading face and the body pairing, in both scripts. A serif display face is on the table; the previous build used a serif and the owner liked it.
- Surface and texture treatment: what a card is, what a section is, how much rule and how much paper.
- Imagery policy: what kind of plant imagery appears, where, and how it is treated. Product photography is real and will come from sellers.
- The corner and rule language: how sharp, how heavy, where a border does the work.

## The two pages it will be judged on

1. **Plant Care Secrets** (`/plant-tips`). A short header, then four care cards (light, watering, air humidity, temperature), then one wider band titled "The Yellow Leaf Mystery" with a warning label, a paragraph and one button to the shop.
2. **Medicine Cabinet** (`/plant-medicines`). A header, then three category cards (natural pesticides, growth boosters, antifungals), each with a title, a sentence and a short ingredient list; then two panels side by side, one pointing to the symptom checker, one about consulting a specialist.

Both are public, both are in the main navigation, both are read by people who are not gardeners yet.

## The trap

Botanical must not become a leaf icon in every corner, a green gradient blob, or a stock photo of a smiling woman holding a pot. If the result could belong to any plant app, it has failed. Aim for a good garden centre or a printed seed catalogue: the plants are the content, and the design knows how to get out of the way.

## What to send back

Two rendered images of the two pages above, at desktop width, light mode, English, plus one swatch sheet showing the palette, the type pairing in both scripts, and the corner and rule treatment. Enough for the owner to judge the system before it goes everywhere.
