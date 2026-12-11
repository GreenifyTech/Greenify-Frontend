import { useLang } from '../context/LangContext';
import { GraduationCap, Users, Mail } from 'lucide-react';

import { INSTAGRAM_URL, InstagramMark } from '../components/common/InstagramLink';
import TicketPanel from '../components/support/TicketPanel';

const team = [
  { 
    name: "Youssef Tarek Mohammed", 
    id: "971221408",
    links: { linkedin: "https://www.linkedin.com/in/youssef-tarek-388bba255/?skipRedirect=true" }
  },
  { 
    name: "Khalid Samy Abd-Elzaher", 
    id: "971221103",
    links: {
      linkedin: "https://www.linkedin.com/in/khalid-samy/",
      github: "https://github.com/khalidsamy",
      portfolio: "https://khalid-samy.vercel.app/"
    }
  },
  { name: "Mahmoud Ahmed Saad", id: "971221304" },
  { 
    name: "Hesham Amr Mohammed", 
    id: "971221386",
    links: { linkedin: "https://www.linkedin.com/in/hesham-pebrs/" }
  },
  { name: "Mariam Hossam", id: "971221320" },
  { name: "Nada Mohamed", id: "971221366" }
];

export default function Support() {
  const { t, lang } = useLang();
  return (
    <div className="min-h-screen bg-page pt-28 pb-16 px-4 md:px-8 transition-all duration-300 antialiased">
      <div className="max-w-7xl mx-auto">
        
        {/* HEADER */}
        <div className="text-center mb-16 md:mb-20">
          <h1 className="text-4xl md:text-5xl font-extrabold text-ink mb-6 tracking-tight">
            {t('pg_dev_team')}
            <span className={lang === 'ar' ? undefined : 'text-primary'}>{t('pg_join')}</span>
            {t('pg_support')}
          </h1>
          <p className="text-ink-soft max-w-2xl mx-auto text-lg font-medium">
            {t('pg_support_lead')}
          </p>
        </div>

        <TicketPanel />

        {/* ACADEMIC CONTEXT */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-20">
          <div className="lg:col-span-2 bg-surface rounded-2xl p-8 md:p-12 text-ink border border-line shadow-sm relative overflow-hidden group">
            <div className="relative z-10">
              <div className="flex items-center gap-3 text-primary font-bold uppercase tracking-widest text-xs mb-6">
                <GraduationCap size={20} />{t('pg_academic')}</div>
              <div className="mb-8 flex items-center gap-4">
                <img
                  src="https://res.cloudinary.com/dvbpoxaae/image/upload/f_auto,q_auto,w_200,h_200,c_fit/v1796751598/image-b1be3ca2_yc3zlb.jpg"
                  alt={`${t('pg_university')} seal`}
                  width="72"
                  height="72"
                  loading="lazy"
                  decoding="async"
                  className="h-16 w-16 shrink-0 rounded-full bg-white object-contain p-1 ring-1 ring-line md:h-20 md:w-20"
                />
                <h2 className="text-2xl md:text-3xl font-serif font-bold">{t('pg_university')}</h2>
              </div>
              <div className="space-y-4 text-ink-soft font-medium text-sm md:text-base">
                <p className="flex items-center gap-3"><span className="w-1.5 h-1.5 bg-primary-soft0 rounded-full"></span>{t('pg_faculty')}</p>
                <p className="flex items-center gap-3"><span className="w-1.5 h-1.5 bg-primary-soft0 rounded-full"></span>{t('pg_program')}</p>
                <p className="flex items-center gap-3"><span className="w-1.5 h-1.5 bg-primary-soft0 rounded-full"></span>{t('pg_project_no')}</p>
              </div>
            </div>
            <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-primary-soft rounded-full blur-3xl group-hover:scale-125 transition-transform duration-1000"></div>
          </div>

          <div className="bg-surface rounded-2xl p-8 border border-line shadow-sm">
            <div className="flex items-center gap-3 text-primary font-bold uppercase tracking-widest text-xs mb-8">
              <Users size={20} />{t('pg_supervisors')}</div>
            <div className="space-y-8">
              <div>
                <p className="text-[10px] font-bold text-ink-soft uppercase tracking-widest mb-1">{t('pg_it_section')}</p>
                <p className="text-xl font-bold text-ink ">Dr. Shimaa Ouf</p>
              </div>
              <div className="pt-6 border-t border-line">
                <p className="text-[10px] font-bold text-ink-soft uppercase tracking-widest mb-1">{t('pg_business_section')}</p>
                <p className="text-xl font-bold text-ink ">Dr. Rasha Al-Kurdi</p>
              </div>
            </div>
          </div>
        </div>

        {/* TEAM GRID */}
        <div className="mb-20">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold text-ink mb-2">{t('pg_dev_team')}</h3>
            <p className="text-primary font-bold uppercase tracking-widest text-[10px]">{t('pg_experts')}</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {team.map((member) => (
              <div 
                key={member.id} 
                className="bg-surface rounded-2xl p-8 flex flex-col items-center text-center shadow-sm border border-line transition-all duration-500 hover:-translate-y-2 hover:shadow-xl  relative overflow-hidden group"
              >
                <div className="w-20 h-20 rounded-full bg-primary-soft text-primary flex items-center justify-center text-3xl font-bold mb-6 group-hover:scale-110 group-hover:bg-primary-soft transition-all duration-500">
                  {member.name[0]}
                </div>
                
                <h4 className="text-xl font-bold text-ink mb-1">{member.name}</h4>
                <p className="text-sm font-medium text-primary mb-6 bg-primary-soft px-3 py-1 rounded-full">ID: {member.id}</p>
                
                <div className="flex gap-4 mt-auto pt-6 border-t border-line w-full justify-center">
                  {member.links?.linkedin && (
                    <a 
                      href={member.links.linkedin} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="p-3 bg-page rounded-medium text-ink-soft hover:text-[#0077b5] hover:bg-surface transition-all active:scale-90"
                      title={t('pg_linkedin')}
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                    </a>
                  )}
                  {member.links?.github && (
                    <a 
                      href={member.links.github} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="p-3 bg-page rounded-medium text-ink-soft hover:text-white hover:bg-deep transition-all active:scale-90"
                      title={t('pg_github')}
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
                    </a>
                  )}
                  {member.links?.portfolio && (
                    <a 
                      href={member.links.portfolio} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="p-3 bg-page rounded-medium text-ink-soft hover:text-primary hover:bg-surface transition-all active:scale-90"
                      title={t('pg_portfolio')}
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/><path d="M2 12h20"/></svg>
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CONTACT SECTION */}
        <div className="bg-surface rounded-2xl p-5 sm:p-8 md:p-10 border border-line shadow-sm">
          <h4 className="text-xl font-bold text-ink mb-2 flex items-center gap-3">
            <Mail className="text-primary" size={24} />{t('pg_need_help')}</h4>
          <p className="text-ink-soft font-medium mb-6">{t('pg_need_help_sub')}</p>
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <li className="min-w-0">
              <a href="mailto:greenify.eg@gmail.com" className="flex min-w-0 items-center gap-3 rounded-2xl border border-line p-3 text-start sm:gap-4 sm:p-4 transition-colors hover:border-primary">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary text-white"><Mail size={20} aria-hidden="true" /></span>
                <span className="min-w-0">
                  <span className="block text-sm text-ink-soft">{lang === 'ar' ? 'البريد الإلكتروني' : 'Email'}</span>
                  <span className="block truncate font-bold text-ink" dir="ltr">greenify.eg@gmail.com</span>
                </span>
              </a>
            </li>
            <li className="min-w-0">
              <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="flex min-w-0 items-center gap-3 rounded-2xl border border-line p-3 text-start sm:gap-4 sm:p-4 transition-colors hover:border-primary">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary text-white"><InstagramMark size={20} /></span>
                <span className="min-w-0">
                  <span className="block text-sm text-ink-soft">{lang === 'ar' ? 'إنستجرام' : 'Instagram'}</span>
                  <span className="block truncate font-bold text-ink" dir="ltr">@greenify.eg</span>
                </span>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
