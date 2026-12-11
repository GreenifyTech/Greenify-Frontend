import { useLang } from '../../context/LangContext';
import { legal } from '../../content/legal';
import { LAB, display } from '../ui/type';

/**
 * Renders one of the legal pages from src/content/legal.js.
 *
 * The copy is the same shape in both languages, so the layout is written once
 * and the pages cannot drift from each other.
 */
const LegalPage = ({ page }) => {
  const { lang } = useLang();
  const copy = legal[page][lang === 'ar' ? 'ar' : 'en'];

  return (
    <article className="mx-auto max-w-[1200px] px-5 py-12 sm:px-6 lg:px-8">

      <p className={LAB}>{copy.kicker}</p>
      <h1 className={`${display('l')} mt-4 max-w-[18ch]`}>{copy.title}</h1>
      <p className="mt-5 max-w-[42rem] text-[17px] leading-[1.7] text-muted">{copy.intro}</p>

      <div className="legal mt-4">
        {copy.sections.map((section) => (
          <section key={section.heading}>
            <h2>{section.heading}</h2>
            {section.body.map((paragraph) => (
              <p key={paragraph.slice(0, 40)}>{paragraph}</p>
            ))}
          </section>
        ))}
      </div>
    </article>
  );

};

export default LegalPage;
