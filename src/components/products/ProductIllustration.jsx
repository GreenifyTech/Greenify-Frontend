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
      <path d="M100 132v-24" />
      {/* Real gaps: the margin is four open subpaths a side that simply stop at
          each split, and each split is a V of two strokes meeting near the
          midrib. Nothing is painted over the leaf, so the drawing survives any
          surface it sits on. */}
      <g>
        <path d="M100 108C86 107 78 103 72 95" />
        <path d="M64 88C58 82 56 74 58 66" />
        <path d="M62 56C64 48 70 42 76 38" />
        <path d="M84 34C88 31 94 30 100 30" />
        <path d="M100 108C114 107 122 103 128 95" />
        <path d="M136 88C142 82 144 74 142 66" />
        <path d="M138 56C136 48 130 42 124 38" />
        <path d="M116 34C112 31 106 30 100 30" />
        <path d="M72 95 88 88M64 88 88 84" />
        <path d="M58 66 86 64M62 56 86 58" />
        <path d="M76 38 92 46M84 34 94 42" />
        <path d="M128 95 112 88M136 88 112 84" />
        <path d="M142 66 114 64M138 56 114 58" />
        <path d="M124 38 108 46M116 34 106 42" />
        <path d="M100 106V32" />
      </g>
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
      {/* One connected silhouette: body, tapered spout rising off the body, and
          a wide rose at its end. The rose is the shape that makes it a can. */}
      <path d="M92 78h40l-4 50H96Z" />
      <path d="M90 78h44" />
      <path d="M100 78c0-20 26-20 26 0" />
      <path d="M92 94C76 92 60 82 46 68" />
      <path d="M92 108C76 104 60 90 46 78" />
      <path d="M46 68 28 56l-4 30 22-8Z" />
      <path d="M34 60v22M40 62v18" strokeWidth="2" />
      <path d="M100 92h22" />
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
