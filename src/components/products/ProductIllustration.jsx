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

  // Pothos: heart leaves on a trailing vine.
  // Pothos: three heart leaves on a trailing vine.
  // Pothos: heart leaves alternating down a trailing vine.
  'pothos': (
    <>
      <path d="M74 132C84 112 92 96 102 84C110 74 116 64 118 54" />
      <path transform="translate(84 104) rotate(-32)" d="M0 12C-12 10-19 2-17-7C-15-14-6-16 0-10C6-16 15-14 17-7C19 2 12 10 0 12Z" />
      <path transform="translate(110 88) rotate(24)" d="M0 12C-12 10-19 2-17-7C-15-14-6-16 0-10C6-16 15-14 17-7C19 2 12 10 0 12Z" />
      <path transform="translate(112 60) rotate(-18)" d="M0 12C-12 10-19 2-17-7C-15-14-6-16 0-10C6-16 15-14 17-7C19 2 12 10 0 12Z" />
    </>
  ),

  // ZZ plant: upright stems with paired leaflets.
  'zz': (
    <>
      <path d="M86 132c-2-24 0-46 4-66" />
      <path d="M112 132c2-20 4-38 6-54" />
      <path d="M90 100c-10-2-16-8-18-16 10-2 16 4 18 16ZM90 100c10-2 16-8 18-16-10-2-16 4-18 16Z" />
      <path d="M88 82c-9-2-14-8-15-15 9-1 14 5 15 15ZM88 82c9-2 14-8 15-15-9-1-14 5-15 15Z" />
      <path d="M90 66c-8-2-13-7-14-13 8-1 13 4 14 13ZM90 66c8-2 13-7 14-13-8-1-13 4-14 13Z" />
      <path d="M118 106c-9-2-14-7-15-14 9-1 14 4 15 14ZM118 106c9-2 14-7 15-14-9-1-14 4-15 14Z" />
      <path d="M118 90c-8-2-13-7-14-13 8-1 13 4 14 13ZM118 90c8-2 13-7 14-13-8-1-13 4-14 13Z" />
    </>
  ),

  // Peace lily: a spathe and spadix above broad leaves.
  // Peace lily: two broad leaves under a spathe on its own stem.
  'peace-lily': (
    <>
      <path d="M96 132C96 110 100 90 106 72" />
      <path d="M96 132C78 128 66 114 64 96C82 98 94 112 96 132Z" />
      <path d="M96 132C112 126 122 112 124 96C108 100 98 114 96 132Z" />
      <path d="M106 72C118 60 132 56 140 60C140 74 130 86 112 84C108 80 106 76 106 72Z" />
      <path d="M112 76L126 68" />
    </>
  ),

  // Fiddle leaf fig: a violin-shaped leaf on a stem.
  // Fiddle leaf fig: one large leaf with a waist, veined.
  // Fiddle leaf fig: the violin leaf, narrow at the base, waisted, pointed.
  'fiddle-leaf': (
    <>
      <path d="M100 132V114" />
      <path d="M100 116C116 114 126 104 126 92C126 83 114 77 108 73C118 67 124 59 124 50C124 31 114 14 100 14C86 14 76 31 76 50C76 59 82 67 92 73C86 77 74 83 74 92C74 104 84 114 100 116Z" />
      <path d="M100 116V14" />
      <path d="M100 96C90 94 84 88 82 80M100 96C110 94 116 88 118 80" />
      <path d="M100 62C90 60 84 54 82 46M100 62C110 60 116 54 118 46" />
      <path d="M100 34C94 33 90 30 88 26M100 34C106 33 110 30 112 26" />
    </>
  ),

  // Cactus: a ribbed barrel with spines and a flower.
  'cactus': (
    <>
      <path d="M100 132c-16 0-26-14-26-34s10-36 26-36 26 16 26 36-10 34-26 34Z" />
      <path d="M100 62v70M88 66c-4 20-4 44 0 64M112 66c4 20 4 44 0 64" />
      <path d="M74 88h-6M74 104h-6M132 88h6M132 104h6M88 60l-4-6M112 60l4-6" />
      <path d="M100 62c-4-8-2-14 4-16 4 6 2 12-4 16Z" />
    </>
  ),

  // Rose: an open bloom on a stem with two leaves.
  'rose': (
    <>
      <path d="M100 132V86" />
      <path d="M100 108c-12 2-20-4-22-14 12-2 20 4 22 14Z" />
      <path d="M100 122c12 2 20-4 22-14-12-2-20 4-22 14Z" />
      <path d="M100 86c-14 0-24-10-24-22s10-22 24-22 24 10 24 22-10 22-24 22Z" />
      <path d="M100 78c-8 0-14-6-14-14s6-14 14-14 14 6 14 14-6 14-14 14Z" />
      <path d="M100 70c-4 0-7-3-7-6s3-6 7-6 7 3 7 6-3 6-7 6Z" />
    </>
  ),

  // Calathea: patterned paddle leaves on their own petioles.
  // Calathea: three broad patterned leaves on their petioles.
  'calathea': (
    <>
      <path d="M100 132C96 120 92 108 89 101" />
      <path d="M100 132V92" />
      <path d="M100 132C104 120 108 108 111 101" />
      <path transform="translate(72 76) rotate(-35)" d="M0 -30C9 -30 15 -18 15 0C15 18 9 30 0 30C-9 30 -15 18 -15 0C-15 -18 -9 -30 0 -30Z" />
      <path transform="translate(72 76) rotate(-35)" d="M0 -26V26M0 -8L-9 -16M0 4L-9 -4" />
      <path transform="translate(100 62)" d="M0 -30C9 -30 15 -18 15 0C15 18 9 30 0 30C-9 30 -15 18 -15 0C-15 -18 -9 -30 0 -30Z" />
      <path transform="translate(100 62)" d="M0 -26V26M0 -8L-9 -16M0 4L-9 -4" />
      <path transform="translate(128 76) rotate(35)" d="M0 -30C9 -30 15 -18 15 0C15 18 9 30 0 30C-9 30 -15 18 -15 0C-15 -18 -9 -30 0 -30Z" />
      <path transform="translate(128 76) rotate(35)" d="M0 -26V26M0 -8L-9 -16M0 4L-9 -4" />
    </>
  ),

  // Dracaena: a bare trunk under a crown of long leaves.
  // Dracaena: a ringed trunk under a crown of tapered blades.
  'dracaena': (
    <>
      <path d="M96 132V92M104 132V92" />
      <path d="M96 104H104M96 116H104M96 126H104" />
      <path d="M100 92C92 80 84 66 82 50C92 62 100 78 100 92Z" />
      <path d="M100 92C98 76 98 60 100 44C104 60 104 78 100 92Z" />
      <path d="M100 92C108 80 116 66 118 50C108 62 100 78 100 92Z" />
      <path d="M100 92C88 90 76 84 66 74C80 78 92 84 100 92Z" />
      <path d="M100 92C112 90 124 84 134 74C120 78 108 84 100 92Z" />
    </>
  ),

  // Palm: a fan of fronds drooping from one point.
  // Palm: six tapered fronds fanning from one point.
  // Lady palm: a fan of fronds from one point.
  'fan-palm': (
    <>
      <path d="M100 132V88" />
      <path d="M100 88C116 90 130 98 140 110C126 108 110 100 100 88Z" />
      <path d="M100 88C118 84 132 84 146 88C132 94 116 94 100 88Z" />
      <path d="M100 88C112 74 122 64 136 56C128 72 116 82 100 88Z" />
      <path d="M100 88C88 74 78 64 64 56C72 72 84 82 100 88Z" />
      <path d="M100 88C82 84 68 84 54 88C68 94 84 94 100 88Z" />
      <path d="M100 88C84 90 70 98 60 110C74 108 90 100 100 88Z" />
    </>
  ),

  // Areca palm: three pinnate fronds, leaflets down each stem.
  'areca-palm': (
    <>
      <path d="M100 132C96 112 86 92 74 76" />
      <path d="M100 132C100 108 100 84 100 56" />
      <path d="M100 132C104 112 114 92 126 76" />
      <path d="M96 114L76 104M93 103L72 91M91 92L72 80" />
      <path d="M96 114L114 104M93 103L118 91M91 92L118 80" />
      <path d="M100 116L82 108M100 105L80 95M100 94L80 82" />
      <path d="M100 116L118 108M100 105L120 95M100 94L120 82" />
      <path d="M104 114L124 104M107 103L126 91M109 92L126 80" />
      <path d="M104 114L86 104M107 103L84 91M109 92L84 80" />
    </>
  ),

  // Spider plant: arching blades with a plantlet on its runner.
  // Spider plant: arching tapered blades.
  'spider-plant': (
    <>
      <path d="M100 130C88 120 76 104 68 86C82 96 94 112 100 130Z" />
      <path d="M100 130C92 116 84 98 80 78C88 88 96 108 100 130Z" />
      <path d="M100 130C100 114 100 96 98 74C104 94 104 114 100 130Z" />
      <path d="M100 130C108 116 116 98 120 78C112 88 104 108 100 130Z" />
      <path d="M100 130C112 120 124 104 132 86C118 96 106 112 100 130Z" />
      <path d="M100 128C110 126 116 120 118 112" />
    </>
  ),

  // Philodendron: heart leaves up a stem, with an aerial root.
  'philodendron': (
    <>
      <path d="M100 132V62" />
      <path d="M100 122C110 120 116 112 116 102" />
      <path transform="translate(86 108) rotate(-30)" d="M0 13C-13 11-21 2-19-8C-17-15-7-17 0-11C7-17 17-15 19-8C21 2 13 11 0 13Z" />
      <path transform="translate(114 90) rotate(32)" d="M0 13C-13 11-21 2-19-8C-17-15-7-17 0-11C7-17 17-15 19-8C21 2 13 11 0 13Z" />
      <path transform="translate(88 70) rotate(-30)" d="M0 13C-13 11-21 2-19-8C-17-15-7-17 0-11C7-17 17-15 19-8C21 2 13 11 0 13Z" />
    </>
  ),

  // Seed packets: one packet, a different crop on each face.
  'cucumber-seeds': (
    <>
      <path d="M64 34h72v88H64Z" />
      <path d="M64 46h72" />
      <path d="M78 34v12M122 34v12" />
      <path transform="translate(100 88) rotate(-28)" d="M0 -24C8 -24 14 -12 14 0C14 12 8 24 0 24C-8 24 -14 12 -14 0C-14 -12 -8 -24 0 -24Z" />
      <path transform="translate(100 88) rotate(-28)" d="M-5 -12v2M5 -6v2M-4 2v2M6 10v2M-2 16v2" />
    </>
  ),

  'pepper-seeds': (
    <>
      <path d="M64 34h72v88H64Z" />
      <path d="M64 46h72" />
      <path d="M78 34v12M122 34v12" />
      <path d="M84 74C84 66 91 60 100 60C109 60 116 66 116 74C116 79 114 82 114 88C114 102 108 112 100 112C92 112 86 102 86 88C86 82 84 79 84 74Z" />
      <path d="M100 60V52M96 52C97 49 103 49 104 52" />
    </>
  ),

  'mint-seeds': (
    <>
      <path d="M64 34h72v88H64Z" />
      <path d="M64 46h72" />
      <path d="M78 34v12M122 34v12" />
      <path d="M100 112V64" />
      <path d="M100 100C89 100 80 93 78 84C90 82 99 88 100 100C101 88 110 82 122 84C120 93 111 100 100 100Z" />
      <path d="M100 82C91 82 84 76 82 68C92 67 99 72 100 82C101 72 108 67 118 68C116 76 109 82 100 82Z" />
    </>
  ),

  'sunflower-seeds': (
    <>
      <path d="M64 34h72v88H64Z" />
      <path d="M64 46h72" />
      <path d="M78 34v12M122 34v12" />
      <path d="M100 112V92" />
      <path d="M100 92C92 92 86 88 84 80C92 78 98 82 100 90C102 82 108 78 116 80C114 88 108 92 100 92Z" />
      <path d="M100 74C108 74 114 68 114 60C114 52 108 46 100 46C92 46 86 52 86 60C86 68 92 74 100 74Z" />
      <path d="M100 58C104 58 106 60 106 64C106 68 104 70 100 70C96 70 94 68 94 64C94 60 96 58 100 58Z" />
    </>
  ),

  'coriander-seeds': (
    <>
      <path d="M64 34h72v88H64Z" />
      <path d="M64 46h72" />
      <path d="M78 34v12M122 34v12" />
      <path d="M100 112V78" />
      <path d="M100 78C90 78 82 72 80 62C90 60 98 66 100 78C102 66 110 60 120 62C118 72 110 78 100 78Z" />
      <path d="M100 78C96 70 96 62 100 56C104 62 104 70 100 78Z" />
    </>
  ),

  'watermelon-seeds': (
    <>
      <path d="M64 34h72v88H64Z" />
      <path d="M64 46h72" />
      <path d="M78 34v12M122 34v12" />
      <path d="M74 100C74 84 86 70 100 70C114 70 126 84 126 100Z" />
      <path d="M80 96C81 84 89 76 100 76C111 76 119 84 120 96" />
      <path d="M92 90C93 92 93 94 92 96M100 88C101 90 101 92 100 94M108 90C109 92 109 94 108 96" />
    </>
  ),

  // Liquid feed: a bottle with a cap and a label band.
  'liquid-feed': (
    <>
      <path d="M92 34H108V44L114 52V126H86V52L92 44Z" />
      <path d="M90 30H110" />
      <path d="M86 78H114" />
      <path d="M92 100C96 96 100 96 104 100C108 96 112 96 114 98" />
    </>
  ),

  // Terracotta pot: a rim and a tapering body.
  'terracotta-pot': (
    <>
      <path d="M70 62H130V76H70Z" />
      <path d="M76 76L84 124H116L124 76" />
      <path d="M100 40V62M100 50C92 50 86 44 86 36C94 36 100 42 100 50C100 42 106 36 114 36C114 44 108 50 100 50" />
    </>
  ),

  // Trowel: a handle and a pointed blade.
  // Trowel: a dished blade, a socket and a handle.
  'trowel': (
    <>
      <path d="M94 34H106V56H94Z" />
      <path d="M92 50H108V64H92Z" />
      <path d="M78 64H122C122 88 112 112 100 124C88 112 78 88 78 64Z" />
      <path d="M100 70V112" />
    </>
  ),

  // Gloves: one garden glove, fingers and a cuff.
  'gloves': (
    <>
      <path d="M78 116V74C78 68 82 64 86 64C89 64 91 67 91 71V56C91 50 95 46 99 46C103 46 106 50 106 56V64C106 60 109 57 112 57C116 57 118 60 118 65V80C118 76 121 74 124 74C127 74 129 77 129 81V100C129 114 118 124 104 124C90 124 78 122 78 116Z" />
      <path d="M78 100H129" />
    </>
  ),

  // Mister: a trigger sprayer on a bottle.
  'mister': (
    <>
      <path d="M86 60H114V126H86Z" />
      <path d="M92 60V46H108V60" />
      <path d="M108 40H124L132 48" />
      <path d="M108 46C114 46 118 42 120 36" />
      <path d="M86 84H114" />
    </>
  ),

  // Pruning saw: a curved blade with teeth and a handle.
  'pruning-saw': (
    <>
      <path d="M56 54H74V70H56Z" />
      <path d="M74 58C96 60 118 72 136 92" />
      <path d="M74 70C96 72 116 84 132 100" />
      <path d="M84 63l-2 8M96 68l-2 8M108 75l-2 8M120 84l-2 8" />
    </>
  ),

  // Dibber: a tapered rod with a crossbar handle.
  'dibber': (
    <>
      <path d="M96 48H104V96L100 114L96 96Z" />
      <path d="M84 40H116V48H84Z" />
      <path d="M100 48V40" />
    </>
  ),

  // Potting mix: a standing bag with a plant mark.
  'potting-mix': (
    <>
      <path d="M72 44H128L136 126H64Z" />
      <path d="M72 56H128" />
      <path d="M100 110V78M100 92C92 92 86 86 86 78C94 78 100 84 100 92C100 84 106 78 114 78C114 86 108 92 100 92" />
    </>
  ),

  // Coco peat: a compressed brick.
  'coco-peat': (
    <>
      <path d="M62 62H138V112H62Z" />
      <path d="M62 78H138" />
      <path d="M78 86V104M94 86V104M110 86V104M126 86V104" />
      <path d="M62 62H138" />
    </>
  ),

  // Perlite: a tub with a lid.
  'perlite': (
    <>
      <path d="M72 52H128V62H72Z" />
      <path d="M76 62H124V122H76Z" />
      <path d="M88 84a3 3 0 1 0 0 6 3 3 0 0 0 0-6M108 92a3 3 0 1 0 0 6 3 3 0 0 0 0-6M94 104a3 3 0 1 0 0 6 3 3 0 0 0 0-6M114 78a3 3 0 1 0 0 6 3 3 0 0 0 0-6" />
    </>
  ),

  // Rooting powder: a sachet with a root mark.
  'rooting-powder': (
    <>
      <path d="M78 54H122L128 120H72Z" />
      <path d="M78 54L84 46H116L122 54" />
      <path d="M100 104V76M100 88L90 80M100 96L110 88" />
    </>
  ),

  // Seaweed extract: a jug with a handle.
  'seaweed-extract': (
    <>
      <path d="M92 42H108V56H92Z" />
      <path d="M82 56H118V124H82Z" />
      <path d="M118 70C132 72 132 96 118 98" />
      <path d="M82 92H118" />
      <path d="M88 104C94 100 100 100 106 104C110 100 114 100 116 102" />
    </>
  ),

  // Insecticidal soap: a spray bottle with a long nozzle.
  'insect-soap': (
    <>
      <path d="M84 62H114V126H84Z" />
      <path d="M88 62V48H104V62" />
      <path d="M104 48H128" />
      <path d="M96 54C92 58 90 62 90 66" />
      <path d="M84 88H114" />
    </>
  ),

  // Seed tray: six cells in a shallow tray.
  'seed-tray': (
    <>
      <path d="M62 78H138L132 118H68Z" />
      <path d="M62 78H138" />
      <path d="M87 78L85 118M100 78V118M113 78L115 118" />
      <path d="M100 78V60M100 66C94 66 90 62 90 56C96 56 100 60 100 66C100 60 104 56 110 56C110 62 106 66 100 66" />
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
