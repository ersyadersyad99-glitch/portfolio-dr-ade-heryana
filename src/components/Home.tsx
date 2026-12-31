import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Eye,
  FileText,
  Mail,
  MapPin,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useContent } from '../context/ContentContext';
import { PROFILE_META, QUICK_STATS } from '../data/profile';
import { UI_TRANSLATIONS } from '../data/translations';
import {
  AcademicMetrics,
  DEFAULT_ACADEMIC_METRICS,
  fetchAcademicMetrics,
  formatEnglishNumber,
  formatIndonesianNumber,
} from '../services/metricsApi';
import { SEO } from './SEO';
import { ActivityProgressBadge } from './ActivityProgressBadge';
import { ActivityDetailModal } from './ActivityDetailModal';
import { OngoingActivity } from '../types/portfolio';
import { formatLocalizedPeriod, formatLocalizedTerm } from '../utils/i18nDisplay';
import {
  InteractiveHeading,
  InteractivePortraitCard,
  LUXURY_EASE,
  Reveal,
} from './MotionPrimitives';

export const Home: React.FC = () => {
  const { lang, t, toPath } = useLanguage();
  const { activities, publications } = useContent();
  const [metrics, setMetrics] = useState<AcademicMetrics>(DEFAULT_ACADEMIC_METRICS);
  const [selectedActivity, setSelectedActivity] = useState<OngoingActivity | null>(null);

  useEffect(() => {
    let active = true;
    void fetchAcademicMetrics().then((data) => {
      if (active) setMetrics(data);
    });
    return () => {
      active = false;
    };
  }, []);

  const liveStats = useMemo(() => {
    const formattedCitations =
      lang === 'id'
        ? formatIndonesianNumber(metrics.scholar.citations)
        : formatEnglishNumber(metrics.scholar.citations);

    return QUICK_STATS.map((stat, idx) => {
      if (idx === 1) {
        return {
          ...stat,
          value: formattedCitations,
          sublabel: {
            id: `h-index ${metrics.scholar.hIndex} · i10-index ${metrics.scholar.i10Index}`,
            en: `h-index ${metrics.scholar.hIndex} · i10-index ${metrics.scholar.i10Index}`,
          },
          href: metrics.scholar.url,
        };
      }
      if (idx === 2) {
        return {
          ...stat,
          value: metrics.sinta.overall,
          sublabel: {
            id: `SINTA Score 3Yr: ${metrics.sinta.threeYear}`,
            en: `SINTA 3Yr Score: ${metrics.sinta.threeYear}`,
          },
          href: metrics.sinta.url,
        };
      }
      if (idx === 3) {
        const rgScoreFormatted =
          lang === 'id'
            ? metrics.researchGate.score
            : metrics.researchGate.score.replace('.', ',');
        const rgCitationsFormatted =
          lang === 'id'
            ? formatIndonesianNumber(metrics.researchGate.citations)
            : formatEnglishNumber(metrics.researchGate.citations);
        return {
          ...stat,
          value: rgScoreFormatted,
          sublabel: {
            id: `${rgCitationsFormatted} Sitasi · h-index ${metrics.researchGate.hIndex}`,
            en: `${rgCitationsFormatted} Citations · h-index ${metrics.researchGate.hIndex}`,
          },
          href: metrics.researchGate.url,
        };
      }
      if (idx === 4) {
        return {
          ...stat,
          value: metrics.researchGate.publicationsLabel || stat.value,
          href: metrics.researchGate.url,
        };
      }
      return { ...stat, href: undefined as string | undefined };
    });
  }, [lang, metrics]);

  const featuredActivities = activities.filter((a) => a.featured).slice(0, 2);
  const featuredPublications = publications.filter((p) => p.featured).slice(0, 3);

  return (
    <div className="space-y-20 sm:space-y-24">
      <SEO
        title={t(UI_TRANSLATIONS.seo.home.title)}
        description={t(UI_TRANSLATIONS.seo.home.description)}
        path="/"
      />

      {/* Luxury Split Hero Section */}
      <section className="pt-10 sm:pt-16">
        <div className="grid items-center gap-12 md:grid-cols-12 md:gap-14">
          {/* Portrait Column */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.12, ease: LUXURY_EASE }}
            className="order-1 md:order-2 md:col-span-5"
          >
            <div className="relative mx-auto max-w-[310px] sm:max-w-[360px] md:max-w-none">
              <InteractivePortraitCard
                slides={PROFILE_META.portraitSlides.map((slide) => ({
                  src: slide.src,
                  alt: t(slide.alt),
                  objectPosition: slide.objectPosition,
                }))}
              />
              <div className="mt-5 flex items-center justify-between px-1 text-xs text-[#57534E]">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#B89552]" />
                  {t(PROFILE_META.location)}
                </span>
                <span className="font-medium text-[#0B1F2A]">
                  {t(PROFILE_META.roleBadge)}
                </span>
              </div>
            </div>
          </motion.div>

          {/* Editorial Copy Column */}
          <div className="order-2 md:order-1 md:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: LUXURY_EASE }}
              className="inline-flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.16em] text-[#B89552] uppercase"
            >
              <span aria-hidden="true" className="h-px w-8 bg-[#B89552]" />
              <span>{t(PROFILE_META.eyebrow)}</span>
            </motion.div>

            <InteractiveHeading
              as="h1"
              animateEntrance
              className="font-editorial mt-5 text-[28px] leading-[1.15] font-semibold sm:text-4xl lg:text-[42px] xl:text-[46px]"
            >
              {lang === 'en' ? (
                <>
                  <span className="whitespace-nowrap">{PROFILE_META.name}</span>
                  <span className="mt-2 block font-sans text-base font-medium tracking-normal text-[#141413]/85 sm:text-lg">
                    – Public Health Academic, Researcher and Healthcare Consultant
                  </span>
                </>
              ) : (
                <>
                  <span className="whitespace-nowrap">{PROFILE_META.name}</span>
                  <span className="mt-2 block font-sans text-base font-medium tracking-normal text-[#141413]/85 sm:text-lg">
                    – Akademisi, Peneliti &amp; Konsultan Kesehatan Masyarakat
                  </span>
                </>
              )}
            </InteractiveHeading>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16, ease: LUXURY_EASE }}
              className="mt-3 text-sm font-medium leading-relaxed text-[#57534E] sm:text-base"
            >
              {t(PROFILE_META.tagline)}
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.22, ease: LUXURY_EASE }}
              className="mt-5 max-w-xl text-[15px] leading-[1.8] text-[#57534E]"
            >
              {t(PROFILE_META.bio)}
            </motion.p>

            {/* Expertise Tags */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.28, ease: LUXURY_EASE }}
              className="mt-6 flex flex-wrap gap-2"
            >
              {t(PROFILE_META.expertise).map((topic) => (
                <span
                  key={topic}
                  className="rounded-full border border-[#E7E2D8] bg-white px-3.5 py-1 text-xs font-medium text-[#57534E] transition-colors hover:border-[#B89552]/60 hover:text-[#141413]"
                >
                  {topic}
                </span>
              ))}
            </motion.div>

            {/* Primary Navy & Outlined Gold/Charcoal CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.34, ease: LUXURY_EASE }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <Link to={toPath('/karya')}>
                <motion.span
                  whileHover={{ y: -2, boxShadow: '0 12px 24px -10px rgba(11, 31, 42, 0.45)' }}
                  whileTap={{ scale: 0.98 }}
                  className="inline-flex items-center gap-2.5 rounded-lg bg-[#0B1F2A] px-6 py-3.5 text-sm font-medium text-[#FBF9F5] transition-colors hover:bg-[#133142]"
                >
                  <BookOpen className="h-4 w-4 text-[#B89552]" />
                  {t(UI_TRANSLATIONS.home.ctaPublications)}
                </motion.span>
              </Link>

              <Link to={toPath('/kontak')}>
                <motion.span
                  whileHover={{ y: -2, borderColor: '#B89552' }}
                  whileTap={{ scale: 0.98 }}
                  className="inline-flex items-center gap-2.5 rounded-lg border border-[#141413]/25 bg-white px-6 py-3.5 text-sm font-medium text-[#141413] transition-colors hover:text-[#0B1F2A]"
                >
                  <Mail className="h-4 w-4 text-[#B89552]" />
                  {t(UI_TRANSLATIONS.home.ctaContact)}
                </motion.span>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Minimalist Luxury Stats Strip with Hairline Vertical Dividers */}
      <Reveal>
        <section aria-label={t(UI_TRANSLATIONS.home.statsAria)}>
          <div className="grid grid-cols-2 divide-y divide-[#E7E2D8] overflow-hidden rounded-xl border border-[#E7E2D8] bg-white sm:grid-cols-3 lg:grid-cols-5 lg:divide-x lg:divide-y-0">
            {liveStats.map((stat, idx) => {
              const cardContent = (
                <>
                  <p className="font-editorial text-4xl font-semibold text-[#0B1F2A] sm:text-[38px] xl:text-[42px]">
                    {stat.value}
                  </p>
                  <div className="mt-2 h-px w-7 bg-[#B89552]/70" />
                  <p className="mt-2.5 text-sm font-semibold text-[#141413]">{t(stat.label)}</p>
                  <p className="mt-0.5 text-xs text-[#57534E]">{t(stat.sublabel)}</p>
                </>
              );

              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: idx * 0.07, ease: LUXURY_EASE }}
                  className={`p-6 transition-colors hover:bg-[#FBF9F5]/70 sm:p-6 ${
                    idx === liveStats.length - 1 ? 'col-span-2 sm:col-span-1' : ''
                  }`}
                >
                  {stat.href ? (
                    <a
                      href={stat.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block focus:outline-none"
                    >
                      {cardContent}
                    </a>
                  ) : (
                    cardContent
                  )}
                </motion.div>
              );
            })}
          </div>
        </section>
      </Reveal>

      {/* Curated Highlights: 2 Ongoing Activities */}
      <section>
        <Reveal>
          <div className="flex flex-col justify-between gap-3 border-b border-[#E7E2D8] pb-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.16em] text-[#B89552] uppercase">
                {t(UI_TRANSLATIONS.home.activitiesEyebrow)}
              </p>
              <InteractiveHeading
                as="h2"
                className="font-editorial mt-1.5 text-3xl font-semibold sm:text-4xl"
              >
                {t(UI_TRANSLATIONS.home.activitiesHeading)}
              </InteractiveHeading>
            </div>
            <Link
              to={toPath('/kontak')}
              className="group inline-flex items-center gap-1.5 text-sm font-medium text-[#0B1F2A] transition-colors hover:text-[#B89552]"
            >
              {t(UI_TRANSLATIONS.home.activitiesLink)}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {featuredActivities.map((activity, idx) => (
            <motion.article
              key={activity.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: idx * 0.1, ease: LUXURY_EASE }}
              whileHover={{ y: -3 }}
              className="luxury-card-hover flex flex-col justify-between rounded-xl border border-[#E7E2D8] bg-white p-7"
            >
              <div>
                {activity.photoUrl && (
                  <button
                    type="button"
                    onClick={() => setSelectedActivity(activity)}
                    className="mb-5 block w-full overflow-hidden rounded-lg border border-[#E7E2D8] text-left focus:outline-none"
                  >
                    <img
                      src={activity.photoUrl}
                      alt={t(activity.title)}
                      loading="lazy"
                      decoding="async"
                      className="h-44 w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                    />
                  </button>
                )}
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full border border-[#B89552]/35 bg-[#F6EFE2] px-3 py-0.5 text-xs font-semibold text-[#0B1F2A]">
                    {formatLocalizedTerm(t(activity.category), lang)}
                  </span>
                  <ActivityProgressBadge status={activity.progressStatus} variant="inline" />
                </div>

                <h3 className="font-editorial mt-5 text-2xl leading-snug font-semibold text-[#141413]">
                  {t(activity.title)}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#57534E]">
                  {t(activity.description)}
                </p>
              </div>

              <div className="mt-6 flex items-end justify-between gap-3 border-t border-[#E7E2D8]/80 pt-4 text-xs text-[#57534E]">
                <div>
                  <p className="font-semibold text-[#0B1F2A]">{t(activity.partner)}</p>
                  <p className="mt-1">{formatLocalizedPeriod(t(activity.period), lang)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedActivity(activity)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3 py-1.5 text-xs font-semibold text-[#0B1F2A] transition-colors hover:border-[#B89552] hover:bg-[#0B1F2A] hover:text-[#FBF9F5]"
                >
                  <Eye className="h-3.5 w-3.5 text-[#B89552]" />
                  {t({ id: 'View', en: 'View' })}
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      <ActivityDetailModal
        activity={selectedActivity}
        onClose={() => setSelectedActivity(null)}
      />

      {/* Curated Highlights: 3 Latest Publications */}
      <section>
        <Reveal>
          <div className="flex flex-col justify-between gap-3 border-b border-[#E7E2D8] pb-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.16em] text-[#B89552] uppercase">
                {t(UI_TRANSLATIONS.home.publicationsEyebrow)}
              </p>
              <InteractiveHeading
                as="h2"
                className="font-editorial mt-1.5 text-3xl font-semibold sm:text-4xl"
              >
                {t(UI_TRANSLATIONS.home.publicationsHeading)}
              </InteractiveHeading>
            </div>
            <Link
              to={toPath('/karya')}
              className="group inline-flex items-center gap-1.5 text-sm font-medium text-[#0B1F2A] transition-colors hover:text-[#B89552]"
            >
              {t(UI_TRANSLATIONS.home.publicationsLink)}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>

        <div className="mt-8 space-y-4">
          {featuredPublications.map((pub, idx) => (
            <motion.article
              key={pub.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: idx * 0.08, ease: LUXURY_EASE }}
              whileHover={{ y: -2 }}
              className="luxury-card-hover rounded-xl border border-[#E7E2D8] bg-white p-6 sm:p-7"
            >
              <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2.5 text-xs">
                    <span className="rounded-full bg-[#0B1F2A] px-3 py-0.5 font-medium text-[#FBF9F5]">
                      {t(UI_TRANSLATIONS.works.categories[pub.categoryKey])}
                    </span>
                    <span className="font-semibold text-[#B89552]">{pub.year}</span>
                    <span className="text-[#E7E2D8]">•</span>
                    <span className="font-medium text-[#57534E]">{t(pub.publisher)}</span>
                  </div>
                  <h3 className="font-editorial text-2xl leading-snug font-semibold text-[#141413]">
                    {t(pub.title)}
                  </h3>
                  <p className="line-clamp-2 text-sm leading-relaxed text-[#57534E]">
                    {t(pub.abstract)}
                  </p>
                </div>

                <Link
                  to={toPath('/karya')}
                  className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-4 py-2.5 text-xs font-semibold text-[#0B1F2A] transition-colors hover:border-[#B89552] hover:bg-[#0B1F2A] hover:text-[#FBF9F5]"
                >
                  <FileText className="h-3.5 w-3.5 text-[#B89552]" />
                  {t(UI_TRANSLATIONS.home.detailPdf)}
                </Link>
              </div>
            </motion.article>
          ))}
        </div>
      </section>
    </div>
  );
};
