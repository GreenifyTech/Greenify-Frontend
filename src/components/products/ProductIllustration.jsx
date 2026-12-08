/**
 * Drawn product illustrations.
 *
 * One hand for every object: a 200x150 frame, a single stroke weight, round
 * caps and joins, no fill. The stroke is currentColor so one file reads in both
 * themes, and vector geometry keeps it sharp at any width.
 *
 * Keys are the catalogue slugs. Each drawing is sized for optical weight rather
 * than to fill the frame: a monstera leaf and a pair of shears never occupy the
 * same box, so the shapes are tuned to sit together in a row of cards.
 */

const FRAME = '0 0 200 150';

const shapes = {
  // Monstera deliciosa: a split leaf on its petiole.
  'monstera': (
    <>
      <path d="M100 132v-28" />
      {/* Two deep splits cut into each side of a rounded blade: the notches are
          gaps in the outline, not ticks drawn around it. */}
      <path d="M100 104c-20 2-36-6-44-20l16-6c-10-6-16-16-16-28 10-2 18 0 24 6 2-14 10-22 20-22s18 8 20 22c6-6 14-8 24-6 0 12-6 22-16 28l16 6c-8 14-24 22-44 20Z" />
      <path d="M100 102V36" />
      <path d="M100 88 76 78M100 88l24-10M100 66 82 52M100 66l18-14" />
    </>
  ),

  // Snake plant: three upright banded blades, pointed at the tip.
  'snake-plant': (
    <>
      <path d="M74 130c-5-26-6-56 1-80 2-7 5-9 7-3 7 24 8 57 3 83Z" />
      <path d="M100 130c-5-30-5-64 1-92 2-8 5-10 7-3 6 28 6 65 0 95Z" />
      <path d="M126 130c-5-26-6-56 1-80 2-7 5-9 7-3 7 24 8 57 3 83Z" />
      <path d="M77 108h12M78 92h12M80 76h11M103 106h12M104 88h12M106 70h11M129 108h12M130 92h12M132 76h11" />
    </>
  ),

  // Aloe vera: a rosette of tapered leaves.
  'aloe-vera': (
    <g transform="translate(100 92) scale(1.3) translate(-100 -92)">
      {/* Five leaves fanning from one base point, each a teardrop rather than a
          spike, so the shape reads as a rosette and not as a quill. */}
      <path d="M100 126c-10-14-24-24-36-26 4 12 18 24 36 26Z" />
      <path d="M100 126c10-14 24-24 36-26-4 12-18 24-36 26Z" />
      <path d="M100 126c-8-18-20-34-30-42-2 14 10 34 30 42Z" />
      <path d="M100 126c8-18 20-34 30-42 2 14-10 34-30 42Z" />
      <path d="M100 126c-4-22-4-44 0-58 4 14 4 36 0 58Z" />
      <path d="M78 106l8 4M70 96l8 5M122 106l-8 4M130 96l-8 5" />
    </g>
  ),

  // Tomato seeds: a seed packet with the fruit on its face.
  'tomato-seeds': (
    <>
      <path d="M64 34h72v88H64Z" />
      <path d="M64 46h72" />
      <path d="M78 34v12M122 34v12" />
      <path d="M100 104c-13 0-22-9-22-20s9-19 22-19 22 8 22 19-9 20-22 20Z" />
      <path d="M100 66c-4-5-3-9 0-12 3 3 4 7 0 12M95 68l-7-3M105 68l7-3" />
          </>
  ),

  // Basil seeds: the same packet, a sprig on its face.
  'basil-seeds': (
    <>
      <path d="M64 34h72v88H64Z" />
      <path d="M64 46h72" />
      <path d="M78 34v12M122 34v12" />
      <path d="M100 110V68" />
      <path d="M100 98c-10 0-18-6-20-14 10-2 18 2 20 10M100 98c10 0 18-6 20-14-10-2-18 2-20 10" />
      <path d="M100 82c-8 0-14-4-16-11 8-2 14 1 16 8M100 82c8 0 14-4 16-11-8-2-14 1-16 8" />
    </>
  ),

  // Organic fertiliser: a sack with a leaf mark.
  'organic-fertilizer': (
    <>
      <path d="M70 44h60l8 80H62Z" />
      <path d="M70 44c7-7 13-9 22-7M130 44c-7-7-13-9-22-7" />
      <path d="M68 60h64" />
      <path d="M100 112c-13 0-21-8-21-18 13-1 21 6 21 18Z" />
      <path d="M100 112c13 0 21-8 21-18-13-1-21 6-21 18Z" />
      <path d="M100 112V92" />
    </>
  ),

  // Neem oil: a trigger spray bottle.
  'neem-oil': (
    <>
      <path d="M80 66h40v60H80Z" />
      <path d="M90 66V56h20v10" />
      <path d="M88 56V44h24v12" />
      <path d="M112 48h12" />
      <path d="M88 48c-7 0-11 4-11 9" />
      <path d="M100 114c-10 0-16-6-16-13 10-1 16 5 16 13ZM100 114c10 0 16-6 16-13-10-1-16 5-16 13Z" />
      <path d="M100 114V97" />
    </>
  ),

  // Pruning shears: bypass blades on a pivot, one finger hole each side.
  'pruning-shears': (
    <>
      <path d="M100 76 78 34c-3-6 4-12 9-7l26 34" />
      <path d="M100 76l22-42c3-6-4-12-9-7L87 61" />
      <path d="M100 76c-6 12-14 24-22 32" />
      <path d="M100 76c6 12 14 24 22 32" />
      <path d="M78 108a13 13 0 1 0 0 1" />
      <path d="M122 108a13 13 0 1 0 0 1" />
      <path d="M97 70h6" />
    </>
  ),

  // Watering can: body, top handle, long spout with a rose.
  'watering-can': (
    <>
      <path d="M86 70h40l-4 58H90Z" />
      <path d="M84 70h44" />
      <path d="M110 70c0-24 26-24 26 0" />
      <path d="M90 100C72 96 54 84 42 68" />
      <path d="M42 68 28 62l2 14Z" />
      <path d="M28 52l-6-4M22 68l-8 0M40 44l-2-8" />
      <path d="M96 86h20" />
    </>
  ),
};

// Aliases so a renamed slug does not silently drop to the fallback.
shapes['monstera-deliciosa'] = shapes['monstera'];

// The fallback is a drawing too, never a generic icon: a leaf on a stem.
const fallback = (
  <>
    <path d="M100 128V68" />
    <path d="M100 96C84 96 70 87 66 74c16-2 30 7 34 22Z" />
    <path d="M100 82c16 0 30-9 34-22-16-2-30 7-34 22Z" />
    <path d="M100 68c0-11 7-18 16-20" />
  </>
);

const ProductIllustration = ({ slug, className = '' }) => (
  <svg
    viewBox={FRAME}
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    {shapes[slug] || fallback}
  </svg>
);

export default ProductIllustration;
