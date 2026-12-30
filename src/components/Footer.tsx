import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Facebook, Instagram, Linkedin, Mail } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { PROFILE_META } from '../data/profile';
import { UI_TRANSLATIONS } from '../data/translations';

export const Footer: React.FC = () => {
  const { t, toPath } = useLanguage();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-24 border-t border-[#E7E2D8] bg-white">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-6">
            <p className="font-editorial text-2xl font-semibold text-[#0B1F2A]">
              {PROFILE_META.name}
            </p>
            <div className="mt-3 h-px w-12 bg-[#B89552]" />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#57534E]">
              {t(PROFILE_META.affiliation)}. {t(UI_TRANSLATIONS.footer.statement)}
            </p>
            <a
              href={`mailto:${PROFILE_META.email}`}
              className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-[#0B1F2A] transition-colors hover:text-[#B89552]"
            >
              <Mail className="h-4 w-4 text-[#B89552]" />
              {PROFILE_META.email}
            </a>

            {/* Official Social Media Icon Links */}
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              {PROFILE_META.socialLinks.map((social) => {
                const isMobile =
                  typeof navigator !== 'undefined' &&
                  /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
                const openInNewTab = !(isMobile && social.platform === 'linkedin');
                return (
                  <a
                    key={social.platform}
                    href={social.url}
                    target={openInNewTab ? '_blank' : undefined}
                    rel={openInNewTab ? 'noopener noreferrer' : undefined}
                    aria-label={social.label}
                    title={`${social.label} — ${social.handle}`}
                    className="inline-flex items-center gap-2 rounded-full border border-[#E7E2D8] bg-[#FBF9F5] px-3.5 py-1.5 text-xs font-semibold text-[#0B1F2A] transition-colors hover:border-[#B89552] hover:bg-[#F6EFE2]"
                  >
                    {social.platform === 'linkedin' && <Linkedin className="h-3.5 w-3.5 text-[#B89552]" />}
                    {social.platform === 'instagram' && <Instagram className="h-3.5 w-3.5 text-[#B89552]" />}
                    {social.platform === 'facebook' && <Facebook className="h-3.5 w-3.5 text-[#B89552]" />}
                    <span>{social.label}</span>
                  </a>
                );
              })}
            </div>
          </div>

          <div className="md:col-span-3">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-[#57534E] uppercase">
              {t(UI_TRANSLATIONS.footer.navigation)}
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to={toPath('/')} className="text-[#57534E] transition-colors hover:text-[#0B1F2A]">
                  {t(UI_TRANSLATIONS.nav.home)}
                </Link>
              </li>
              <li>
                <Link
                  to={toPath('/profil')}
                  className="text-[#57534E] transition-colors hover:text-[#0B1F2A]"
                >
                  {t(UI_TRANSLATIONS.nav.profile)}
                </Link>
              </li>
              <li>
                <Link
                  to={toPath('/karya')}
                  className="text-[#57534E] transition-colors hover:text-[#0B1F2A]"
                >
                  {t(UI_TRANSLATIONS.nav.publications)}
                </Link>
              </li>
              <li>
                <Link
                  to={toPath('/kontak')}
                  className="text-[#57534E] transition-colors hover:text-[#0B1F2A]"
                >
                  {t(UI_TRANSLATIONS.nav.contact)}
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-[#57534E] uppercase">
              {t(UI_TRANSLATIONS.footer.academicProfiles)}
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {PROFILE_META.academicLinks
                .filter((link) => link.type !== 'email')
                .map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#57534E] transition-colors hover:text-[#0B1F2A]"
                    >
                      {link.label}
                      <ArrowUpRight className="h-3.5 w-3.5 text-[#B89552]" />
                    </a>
                  </li>
                ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-[#E7E2D8] pt-6 text-xs text-[#57534E] sm:flex-row sm:items-center">
          <p>
            &copy; {year} by{' '}
            <a
              href="https://vardh.id"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#0B1F2A] transition-colors hover:text-[#B89552]"
            >
              vardh.id
            </a>
            . {t(UI_TRANSLATIONS.footer.rights)}
          </p>
          <div className="flex items-center gap-4">
            <p>{t(PROFILE_META.location)}</p>
            <span aria-hidden="true" className="text-[#E7E2D8]">·</span>
            <Link
              to="/admin"
              className="font-medium text-[#57534E] transition-colors hover:text-[#B89552]"
            >
              Portal Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
