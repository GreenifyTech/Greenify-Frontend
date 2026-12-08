/**
 * BouquetIllustration
 *
 * One renderer for the arrangement preview, used by the builder and by the
 * order pages. It draws botanical line illustrations, one shape per species,
 * filled with the colour the customer chose, repeated by the stem count and
 * fanned out so a different selection is a visibly different picture.
 *
 * It is an illustration and it says so: it is not a photograph of the bouquet
 * that will arrive, and nothing here pretends to be.
 *
 * Input:
 *   species  array of species names, e.g. ['Rose', 'Lily']
 *   colors   array of hex strings, e.g. ['#EF4444']
 *   count    stem count, 1..30
 */

const STEM = '#3f7a55';
const STEM_DARK = '#2c5a3d';
const WRAP = '#e9e2d4';
const WRAP_LINE = '#c9bfa9';

// Darken a hex colour for the outline, so white flowers still read.
const shade = (hex, amount = 0.35) => {
  const clean = String(hex || '#ffffff').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return '#5b5670';
  const r = Math.round(((num >> 16) & 255) * (1 - amount));
  const g = Math.round(((num >> 8) & 255) * (1 - amount));
  const b = Math.round((num & 255) * (1 - amount));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
};

// Each shape is drawn inside a 100x100 box centred on (50, 50).
const Petal = ({ d, fill, stroke, width = 1.4 }) => (
  <path d={d} fill={fill} stroke={stroke} strokeWidth={width} strokeLinejoin="round" />
);

const SHAPES = {
  Rose: ({ fill, stroke }) => (
    <g>
      {[0, 72, 144, 216, 288].map((angle) => (
        <g key={`outer-${angle}`} transform={`rotate(${angle} 50 50)`}>
          <Petal d="M50 50 C34 46 26 34 32 24 C37 15 50 14 58 22 C64 29 62 42 50 50 Z" fill={fill} stroke={stroke} />
        </g>
      ))}
      {[36, 108, 180, 252, 324].map((angle) => (
        <g key={`inner-${angle}`} transform={`rotate(${angle} 50 50) scale(0.62) translate(30 30)`}>
          <Petal d="M50 50 C36 46 28 35 33 26 C38 18 50 17 57 24 C63 31 61 43 50 50 Z" fill={fill} stroke={stroke} width={2} />
        </g>
      ))}
      <circle cx="50" cy="50" r="7.5" fill={fill} stroke={stroke} strokeWidth="1.6" />
      <path d="M50 44 a6 6 0 1 1 -0.1 12" fill="none" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
    </g>
  ),

  Lily: ({ fill, stroke }) => (
    <g>
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <g key={angle} transform={`rotate(${angle} 50 50)`}>
          <Petal d="M50 50 C42 40 40 22 46 12 C48 8 52 8 54 12 C60 22 58 40 50 50 Z" fill={fill} stroke={stroke} />
        </g>
      ))}
      {[-18, 0, 18].map((angle, i) => (
        <g key={i} transform={`rotate(${angle} 50 50)`}>
          <line x1="50" y1="50" x2="50" y2="30" stroke={stroke} strokeWidth="1.2" strokeLinecap="round" />
          <ellipse cx="50" cy="28" rx="3" ry="1.8" fill={stroke} />
        </g>
      ))}
      <circle cx="50" cy="50" r="4" fill={fill} stroke={stroke} strokeWidth="1.4" />
    </g>
  ),

  Tulip: ({ fill, stroke }) => (
    <g>
      <Petal d="M32 62 C28 44 34 26 50 20 C66 26 72 44 68 62 C62 70 38 70 32 62 Z" fill={fill} stroke={stroke} />
      <Petal d="M50 22 C56 34 58 50 54 64 C52 68 48 68 46 64 C42 50 44 34 50 22 Z" fill={fill} stroke={stroke} width={1.2} />
      <path d="M38 34 C34 44 34 54 38 62" fill="none" stroke={stroke} strokeWidth="1.1" strokeLinecap="round" />
      <path d="M62 34 C66 44 66 54 62 62" fill="none" stroke={stroke} strokeWidth="1.1" strokeLinecap="round" />
    </g>
  ),

  Sunflower: ({ fill, stroke }) => (
    <g>
      {Array.from({ length: 18 }).map((_, i) => {
        const angle = (360 / 18) * i;
        return (
          <g key={i} transform={`rotate(${angle} 50 50)`}>
            <Petal d="M50 44 C46 32 47 20 50 14 C53 20 54 32 50 44 Z" fill={fill} stroke={stroke} width={1.1} />
          </g>
        );
      })}
      <circle cx="50" cy="50" r="15" fill={stroke} opacity="0.9" />
      <circle cx="50" cy="50" r="11" fill={shade(stroke, 0.25)} />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <circle key={a} cx={50 + 6 * Math.cos((a * Math.PI) / 180)} cy={50 + 6 * Math.sin((a * Math.PI) / 180)} r="1.6" fill={fill} opacity="0.85" />
      ))}
    </g>
  ),

  Orchid: ({ fill, stroke }) => (
    <g>
      <Petal d="M50 50 C40 40 32 26 38 18 C44 11 54 14 56 24 C58 33 56 43 50 50 Z" fill={fill} stroke={stroke} />
      <Petal d="M50 50 C60 40 68 26 62 18 C56 11 46 14 44 24 C42 33 44 43 50 50 Z" fill={fill} stroke={stroke} />
      <Petal d="M50 50 C38 48 26 54 24 64 C22 72 30 78 38 74 C46 70 50 60 50 50 Z" fill={fill} stroke={stroke} />
      <Petal d="M50 50 C62 48 74 54 76 64 C78 72 70 78 62 74 C54 70 50 60 50 50 Z" fill={fill} stroke={stroke} />
      <Petal d="M50 52 C44 58 44 68 50 74 C56 68 56 58 50 52 Z" fill={shade(fill, 0.18)} stroke={stroke} width={1.2} />
      <circle cx="50" cy="50" r="4.5" fill={shade(stroke, 0.1)} />
    </g>
  ),

  Daisy: ({ fill, stroke }) => (
    <g>
      {Array.from({ length: 14 }).map((_, i) => {
        const angle = (360 / 14) * i;
        return (
          <g key={i} transform={`rotate(${angle} 50 50)`}>
            <Petal d="M50 46 C47.5 36 48 24 50 18 C52 24 52.5 36 50 46 Z" fill={fill} stroke={stroke} width={1.1} />
          </g>
        );
      })}
      <circle cx="50" cy="50" r="10" fill="#e8c97a" stroke="#a8842f" strokeWidth="1.4" />
    </g>
  ),

  Carnation: ({ fill, stroke }) => (
    <g>
      {[0, 72, 144, 216, 288].map((angle) => (
        <g key={angle} transform={`rotate(${angle} 50 50)`}>
          <Petal
            d="M50 50 C36 50 26 40 27 30 C28 24 33 22 36 26 C38 20 44 18 47 23 C48 18 52 18 53 23 C56 18 62 20 64 26 C67 22 72 24 73 30 C74 40 64 50 50 50 Z"
            fill={fill}
            stroke={stroke}
            width={1.1}
          />
        </g>
      ))}
      <circle cx="50" cy="50" r="6" fill={shade(fill, 0.12)} stroke={stroke} strokeWidth="1.3" />
    </g>
  ),
};

const FALLBACK = ({ fill, stroke }) => (
  <g>
    {[0, 72, 144, 216, 288].map((angle) => (
      <g key={angle} transform={`rotate(${angle} 50 50)`}>
        <Petal d="M50 50 C42 42 40 28 46 20 C50 16 54 18 55 24 C57 34 56 44 50 50 Z" fill={fill} stroke={stroke} />
      </g>
    ))}
    <circle cx="50" cy="50" r="6" fill={fill} stroke={stroke} strokeWidth="1.4" />
  </g>
);

// A stable pseudo-random from the selection, so the same choices always draw
// the same arrangement and a different choice draws a different one.
const hash = (text) => {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
};

const BouquetIllustration = ({ species = [], colors = [], count = 1, className = '', title }) => {
  const stems = Math.max(1, Math.min(30, Number(count) || 1));
  const kinds = species.length ? species : [];
  const palette = colors.length ? colors : ['#b4562f'];
  const seed = hash(`${kinds.join('|')}::${palette.join('|')}::${stems}`);

  const baseX = 200;
  const baseY = 352;
  const spread = Math.min(66, 26 + stems * 3.2);
  const flowerSize = Math.max(34, 92 - stems * 2.4);

  const items = Array.from({ length: stems }).map((_, i) => {
    const t = stems === 1 ? 0.5 : i / (stems - 1);
    const jitter = ((seed >> (i % 16)) % 11) - 5;
    const angle = -spread + t * spread * 2 + jitter * 0.7;
    const length = 118 + ((seed >> ((i + 3) % 16)) % 34);
    const rad = (angle * Math.PI) / 180;
    const tipX = baseX + Math.sin(rad) * length;
    const tipY = baseY - Math.cos(rad) * length;
    const kind = kinds.length ? kinds[i % kinds.length] : 'Rose';
    const color = palette[i % palette.length];
    return { i, angle, tipX, tipY, kind, color, size: flowerSize };
  });

  return (
    <svg
      viewBox="0 0 400 400"
      role="img"
      aria-label={title || `Illustration of ${stems} stem arrangement`}
      className={className}
    >
      {/* leaves sit behind the flowers */}
      {items.map(({ i, tipX, tipY, angle }) => {
        const midX = baseX + (tipX - baseX) * 0.45;
        const midY = baseY + (tipY - baseY) * 0.45;
        const side = i % 2 === 0 ? 1 : -1;
        return (
          <path
            key={`leaf-${i}`}
            d={`M${midX} ${midY} C${midX + side * 26} ${midY - 12} ${midX + side * 34} ${midY - 30} ${midX + side * 20} ${midY - 34} C${midX + side * 8} ${midY - 36} ${midX + side * 2} ${midY - 16} ${midX} ${midY} Z`}
            fill={STEM}
            opacity={0.85}
            transform={`rotate(${angle * 0.12} ${midX} ${midY})`}
          />
        );
      })}

      {/* stems */}
      {items.map(({ i, tipX, tipY }) => (
        <path
          key={`stem-${i}`}
          d={`M${baseX} ${baseY} Q${(baseX + tipX) / 2 + (i % 2 ? 8 : -8)} ${(baseY + tipY) / 2} ${tipX} ${tipY}`}
          fill="none"
          stroke={STEM_DARK}
          strokeWidth={2.4}
          strokeLinecap="round"
        />
      ))}

      {/* flowers */}
      {items.map(({ i, tipX, tipY, kind, color, size }) => {
        const Shape = SHAPES[kind] || FALLBACK;
        const scale = size / 100;
        return (
          <g key={`flower-${i}`} transform={`translate(${tipX - 50 * scale} ${tipY - 50 * scale}) scale(${scale})`}>
            <Shape fill={color} stroke={shade(color, color.toLowerCase() === '#ffffff' ? 0.42 : 0.4)} />
          </g>
        );
      })}

      {/* the wrap */}
      <path d={`M${baseX - 34} ${baseY - 6} L${baseX + 34} ${baseY - 6} L${baseX + 24} ${baseY + 34} L${baseX - 24} ${baseY + 34} Z`} fill={WRAP} stroke={WRAP_LINE} strokeWidth="1.6" />
      <line x1={baseX - 32} y1={baseY + 8} x2={baseX + 32} y2={baseY + 8} stroke={WRAP_LINE} strokeWidth="1.6" />
    </svg>
  );
};

export default BouquetIllustration;
