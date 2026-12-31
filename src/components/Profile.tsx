import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpDown, Award, BadgeCheck, Briefcase, GraduationCap } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { PROFILE_META } from '../data/profile';
import { UI_TRANSLATIONS } from '../data/translations';
import {
  DEFAULT_PROFILE_DATA,
  fetchPublicProfile,
  ProfileDataPayload,
} from '../services/profileApi';
import { ProfileSortMode, sortProfileItems } from '../utils/profileSort';
import {
  formatLocalizedInstitution,
  formatLocalizedPeriod,
  formatLocalizedTerm,
} from '../utils/i18nDisplay';
import { SEO } from './SEO';
import {
  InteractiveHeading,
  LUXURY_EASE,
  Reveal,
  SPRING_SNAPPY,
} from './MotionPrimitives';

type ProfileSectionFilter = 'all' | 'education' | 'experience' | 'certifications' | 'awards';

export const Profile: React.FC = () => {
  const { lang, t } = useLanguage();
  const [activeSection, setActiveSection] = useState<ProfileSectionFilter>('all');
  const [sortMode, setSortMode] = useState<ProfileSortMode>('newest');
  const [profileData, setProfileData] = useState<ProfileDataPayload>(DEFAULT_PROFILE_DATA);

  useEffect(() => {
    let active = true;
    void fetchPublicProfile().then((data) => {
      if (active) setProfileData(data);
    });
    return () => {
      active = false;
    };
  }, []);

  const EDUCATION_LIST = useMemo(
    () =>
      sortProfileItems(
        profileData.education,
        sortMode,
        (i) => i.period,
        (i) => i.degree[lang],
        lang
      ),
    [profileData.education, sortMode, lang]
  );
  const EXPERIENCE_LIST = useMemo(
    () =>
      sortProfileItems(
        profileData.experience,
        sortMode,
        (i) => i.period[lang],
        (i) => i.role[lang],
        lang
      ),
    [profileData.experience, sortMode, lang]
  );
  const CERTIFICATION_LIST = useMemo(
    () =>
      sortProfileItems(
        profileData.certifications,
        sortMode,
        (i) => i.year,
        (i) => i.title[lang],
        lang
      ),
    [profileData.certifications, sortMode, lang]
  );
  const AWARD_LIST = useMemo(
    () =>
      sortProfileItems(
        profileData.awards,
        sortMode,
        (i) => i.year,
        (i) => i.title[lang],
        lang
      ),
    [profileData.awards, sortMode, lang]
  );

  const sectionTabs: { id: ProfileSectionFilter; label: string }[] = [
    { id: 'all', label: t(UI_TRANSLATIONS.profile.filterAll) },
    { id: 'education', label: t(UI_TRANSLATIONS.profile.education.title) },
    { id: 'experience', label: t(UI_TRANSLATIONS.profile.experience.title) },
    { id: 'certifications', label: t(UI_TRANSLATIONS.profile.certifications.title) },
    { id: 'awards', label: t(UI_TRANSLATIONS.profile.awards.title) },
  ];

  const showSection = (section: Exclude<ProfileSectionFilter, 'all'>) =>
    activeSection === 'all' || activeSection === section;

  return (
    <div className="space-y-16 pt-10 sm:pt-14">
      <SEO
        title={t(UI_TRANSLATIONS.seo.profile.title)}
        description={t(UI_TRANSLATIONS.seo.profile.description)}
        path="/profil"
        breadcrumbName={t(UI_TRANSLATIONS.nav.profile)}
      />

      {/* Editorial Header */}
      <header className="border-b border-[#E7E2D8] pb-9">
        <p className="inline-flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.16em] text-[#B89552] uppercase">
          <span aria-hidden="true" className="h-px w-8 bg-[#B89552]" />
          {t(UI_TRANSLATIONS.profile.eyebrow)}
        </p>
        <InteractiveHeading
          as="h1"
          className="font-editorial mt-3 text-4xl font-semibold sm:text-5xl"
        >
          {t(UI_TRANSLATIONS.profile.heading)}
        </InteractiveHeading>
        <p className="mt-4 max-w-3xl text-[15px] leading-[1.8] text-[#57534E]">
          {t(PROFILE_META.extendedBio)}
        </p>

        {/* Section Filter Pills & Sort Control */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label={t(UI_TRANSLATIONS.profile.heading)}
          >
            {sectionTabs.map((tab) => {
              const isActive = activeSection === tab.id;
              return (
                <motion.button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setActiveSection(tab.id)}
                  className={`relative rounded-full px-4 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                    isActive
                      ? 'text-[#FBF9F5]'
                      : 'border border-[#E7E2D8] bg-white text-[#57534E] hover:border-[#B89552]/60 hover:text-[#141413]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="profileLuxuryTab"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-full bg-[#0B1F2A]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </motion.button>
              );
            })}
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-[#E7E2D8] bg-white px-3.5 py-1.5">
            <ArrowUpDown className="h-3.5 w-3.5 text-[#B89552]" />
            <label htmlFor="public-profile-sort" className="text-xs font-medium text-[#57534E]">
              {t({ id: 'Urutkan:', en: 'Sort:' })}
            </label>
            <select
              id="public-profile-sort"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as ProfileSortMode)}
              className="bg-transparent text-xs font-semibold text-[#0B1F2A] focus:outline-none"
            >
              <option value="newest">
                {t({ id: 'Terbaru → Terlama', en: 'Newest → Oldest' })}
              </option>
              <option value="oldest">
                {t({ id: 'Terlama → Terbaru', en: 'Oldest → Newest' })}
              </option>
              <option value="az">{t({ id: 'Abjad A → Z', en: 'A → Z' })}</option>
              <option value="za">{t({ id: 'Abjad Z → A', en: 'Z → A' })}</option>
            </select>
          </div>
        </div>
      </header>

      {/* Education Vertical Editorial Timeline */}
      {showSection('education') && (
        <section aria-labelledby="heading-education" className="space-y-7">
          <Reveal>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#B89552]/30 bg-[#F6EFE2] text-[#0B1F2A]">
                <GraduationCap className="h-5 w-5 text-[#B89552]" />
              </div>
              <div>
                <InteractiveHeading
                  as="h2"
                  id="heading-education"
                  className="font-editorial text-3xl font-semibold"
                >
                  {t(UI_TRANSLATIONS.profile.education.title)}
                </InteractiveHeading>
                <p className="text-xs text-[#57534E]">
                  {t(UI_TRANSLATIONS.profile.education.subtitle)}
                </p>
              </div>
            </div>
          </Reveal>

          <div className="relative ml-4 space-y-6 border-l border-[#E7E2D8] pl-7">
            {EDUCATION_LIST.map((edu, idx) => (
              <motion.article
                key={edu.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.08, ease: LUXURY_EASE }}
                className="luxury-card-hover relative rounded-xl border border-[#E7E2D8] bg-white p-6 sm:p-7"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-7 -left-[35px] flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-[#0B1F2A] bg-[#FBF9F5]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#B89552]" />
                </span>

                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                  <div>
                    <h3 className="font-editorial text-2xl font-semibold text-[#141413]">
                      {t(edu.degree)}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-[#B89552]">{t(edu.field)}</p>
                    <p className="mt-1 text-sm text-[#57534E]">
                      {formatLocalizedInstitution(t(edu.institution), lang)}
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 self-start rounded-full border border-[#E7E2D8] bg-[#FBF9F5] px-3.5 py-1 text-xs font-semibold text-[#0B1F2A]">
                    {formatLocalizedPeriod(edu.period, lang)}
                  </span>
                </div>

                {edu.dissertation && (
                  <p className="mt-4 border-l-2 border-[#B89552]/60 pl-4 text-sm leading-relaxed text-[#57534E] italic">
                    {t(edu.dissertation)}
                  </p>
                )}

                {edu.honors && (
                  <p className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#B89552]/30 bg-[#F6EFE2] px-3.5 py-1 text-xs font-medium text-[#0B1F2A]">
                    <BadgeCheck className="h-3.5 w-3.5 text-[#B89552]" />
                    {t(edu.honors)}
                  </p>
                )}
              </motion.article>
            ))}
          </div>
        </section>
      )}

      {/* Career History Vertical Timeline */}
      {showSection('experience') && (
        <section aria-labelledby="heading-experience" className="space-y-7">
          <Reveal>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#B89552]/30 bg-[#F6EFE2] text-[#0B1F2A]">
                <Briefcase className="h-5 w-5 text-[#B89552]" />
              </div>
              <div>
                <InteractiveHeading
                  as="h2"
                  id="heading-experience"
                  className="font-editorial text-3xl font-semibold"
                >
                  {t(UI_TRANSLATIONS.profile.experience.title)}
                </InteractiveHeading>
                <p className="text-xs text-[#57534E]">
                  {t(UI_TRANSLATIONS.profile.experience.subtitle)}
                </p>
              </div>
            </div>
          </Reveal>

          <div className="relative ml-4 space-y-5 border-l border-[#E7E2D8] pl-7">
            {EXPERIENCE_LIST.map((exp, idx) => (
              <motion.article
                key={exp.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.06, ease: LUXURY_EASE }}
                className="luxury-card-hover relative rounded-xl border border-[#E7E2D8] bg-white p-6 sm:p-7"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-7 -left-[35px] flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-[#B89552] bg-white"
                />

                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="font-editorial text-2xl font-semibold text-[#141413]">
                        {t(exp.role)}
                      </h3>
                      <span className="rounded-full border border-[#E7E2D8] bg-[#FBF9F5] px-2.5 py-0.5 text-[11px] font-semibold text-[#57534E]">
                        {formatLocalizedTerm(t(exp.type), lang)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-[#B89552]">
                      {formatLocalizedInstitution(t(exp.institution), lang)}
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 self-start rounded-full border border-[#E7E2D8] bg-[#FBF9F5] px-3.5 py-1 text-xs font-semibold text-[#0B1F2A]">
                    {formatLocalizedPeriod(t(exp.period), lang)}
                  </span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[#57534E]">{t(exp.description)}</p>
              </motion.article>
            ))}
          </div>
        </section>
      )}

      {/* Training & Certifications 2-Column Structured List */}
      {showSection('certifications') && (
        <section aria-labelledby="heading-certifications" className="space-y-7">
          <Reveal>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#B89552]/30 bg-[#F6EFE2] text-[#0B1F2A]">
                <BadgeCheck className="h-5 w-5 text-[#B89552]" />
              </div>
              <div>
                <InteractiveHeading
                  as="h2"
                  id="heading-certifications"
                  className="font-editorial text-3xl font-semibold"
                >
                  {t(UI_TRANSLATIONS.profile.certifications.title)}
                </InteractiveHeading>
                <p className="text-xs text-[#57534E]">
                  {t(UI_TRANSLATIONS.profile.certifications.subtitle)}
                </p>
              </div>
            </div>
          </Reveal>

          <div className="grid gap-4 sm:grid-cols-2">
            {CERTIFICATION_LIST.map((cert, idx) => (
              <motion.div
                key={cert.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.05, ease: LUXURY_EASE }}
                className="luxury-card-hover flex flex-col justify-between rounded-xl border border-[#E7E2D8] bg-white p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-sm leading-snug font-semibold text-[#141413]">
                      {t(cert.title)}
                    </h3>
                    <span className="shrink-0 rounded-full border border-[#B89552]/35 bg-[#F6EFE2] px-2.5 py-0.5 text-xs font-semibold text-[#0B1F2A]">
                      {formatLocalizedPeriod(cert.year, lang)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#57534E]">
                    {formatLocalizedInstitution(t(cert.issuer), lang)}
                  </p>
                </div>
                {cert.credentialCode && (
                  <p className="mt-3 border-t border-[#E7E2D8]/80 pt-2.5 font-mono text-[11px] text-[#57534E]">
                    ID: {cert.credentialCode}
                  </p>
                )}
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* Awards & Honors Premium Cards with Champagne Gold Year Badges */}
      {showSection('awards') && (
        <section aria-labelledby="heading-awards" className="space-y-7">
          <Reveal>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#B89552]/30 bg-[#F6EFE2] text-[#0B1F2A]">
                <Award className="h-5 w-5 text-[#B89552]" />
              </div>
              <div>
                <InteractiveHeading
                  as="h2"
                  id="heading-awards"
                  className="font-editorial text-3xl font-semibold"
                >
                  {t(UI_TRANSLATIONS.profile.awards.title)}
                </InteractiveHeading>
                <p className="text-xs text-[#57534E]">
                  {t(UI_TRANSLATIONS.profile.awards.subtitle)}
                </p>
              </div>
            </div>
          </Reveal>

          <div className="grid gap-5 sm:grid-cols-2">
            {AWARD_LIST.map((award, idx) => (
              <motion.article
                key={award.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.07, ease: LUXURY_EASE }}
                whileHover={{ y: -3 }}
                className="luxury-card-hover rounded-xl border border-[#E7E2D8] bg-white p-6 sm:p-7"
              >
                <span className="inline-flex items-center rounded-full border border-[#B89552]/40 bg-[#F6EFE2] px-3 py-0.5 text-xs font-semibold tracking-wider text-[#0B1F2A]">
                  {formatLocalizedPeriod(award.year, lang)}
                </span>
                <h3 className="font-editorial mt-4 text-2xl leading-snug font-semibold text-[#141413]">
                  {t(award.title)}
                </h3>
                <p className="mt-1.5 text-xs font-semibold text-[#B89552]">
                  {formatLocalizedInstitution(t(award.institution), lang)}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#57534E]">
                  {t(award.description)}
                </p>
              </motion.article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
