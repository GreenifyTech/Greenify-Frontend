import markFull from '../../assets/logo/mark-full.svg';
import mark24 from '../../assets/logo/mark-24.svg';
import mark16 from '../../assets/logo/mark-16.svg';
import { useLang } from '../../context/LangContext';

/**
 * The Potted Fern emblem, drawn by masking the artwork in currentColor.
 *
 * Three drawings, three ranges, never scaled into each other's range:
 * mark-full for 32px and up, mark-24 for 17 to 31, mark-16 for 16 and below.
 *
 * Each drawing leaves margin inside its own 100-unit box, so a box of the
 * wanted height would draw a smaller mark than asked for. The fractions below
 * are measured from the artwork itself: `drawn` is the height the ink occupies
 * inside the box, `foot` is the empty space under the pot. Dividing by `drawn`
 * makes the ink exactly the requested height, and shifting down by `foot`
 * puts the bottom of the pot on the text baseline, which is the alignment edge
 * the rules name.
 */
const DRAWINGS = [
  { src: markFull, min: 32, drawn: 0.768, foot: 0.073 },
  { src: mark24, min: 17, drawn: 0.773, foot: 0.028 },
  { src: mark16, min: 0, drawn: 0.802, foot: 0.054 },
];

const drawingFor = (height) => DRAWINGS.find((row) => height >= row.min) || DRAWINGS[DRAWINGS.length - 1];

const emblemStyle = (height) => {
  const drawing = drawingFor(height);
  const side = Math.round(height / drawing.drawn);
  const url = 'url("' + drawing.src + '")';
  return {
    display: 'inline-block',
    width: side,
    height: side,
    backgroundColor: 'currentColor',
    WebkitMaskImage: url,
    maskImage: url,
    WebkitMaskRepeat: 'no-repeat',
    maskRepeat: 'no-repeat',
    WebkitMaskSize: 'contain',
    maskSize: 'contain',
    WebkitMaskPosition: 'center',
    maskPosition: 'center',
    flex: 'none',
    // The box is taller than the ink; this puts the pot's foot on the baseline.
    marginBottom: -Math.round(side * drawing.foot),
  };
};

export const Emblem = ({ height = 24, className = '' }) => (
  <span role="img" aria-label="Greenify" className={className} style={emblemStyle(height)} />
);

/**
 * The lockup: emblem plus wordmark, no clay dot. Emblem height is the wordmark
 * size times 1.05 and the gap is 0.3 of that, rounded to whole pixels. Amiri
 * sits lower than the Latin face, so the emblem drops 0.06em in Arabic to keep
 * the foot on the Arabic baseline.
 */
const Logo = ({ size = 32, className = '', wordmarkClassName = '', fluid = false }) => {
  const { lang } = useLang();
  const emblem = Math.round(size * 1.05);
  const gap = Math.round(emblem * 0.3);

  return (
    <span className={`inline-flex items-baseline ${className}`}>
      <span
        aria-hidden="true"
        style={{
          ...emblemStyle(emblem),
          transform: lang === 'ar' ? 'translateY(0.06em)' : undefined,
        }}
      />
      <span className={`wordmark-plain ${wordmarkClassName}`} style={{ marginInlineStart: gap, ...(fluid ? null : { fontSize: size }), direction: 'ltr' }}>
        Greenify
      </span>
    </span>
  );
};

export default Logo;
