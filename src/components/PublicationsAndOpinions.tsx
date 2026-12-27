import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Feather } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { PUBLICATIONS_LIST } from '../data/publications';
import { OPINIONS_LIST } from '../data/opinions';
import { UI_TRANSLATIONS } from '../data/translations';
import { Publications } from './Publications';
import { Opinions } from './Opinions';
import { SEO } from './SEO';
import { InteractiveHeading, LUXURY_EASE, SPRING_SNAPPY } from './MotionPrimitives';

export const PublicationsAndOpinions: React.FC = () => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'publications' | 'opinions'>('publications');

  return (
    <div className="space-y-10 pt-10 sm:pt-14">
      <SEO
        title={t(UI_TRANSLATIONS.seo.publications.title)}
        description={t(UI_TRANSLATIONS.seo.publications.description)}
        path="/karya"
      />

      {/* Header & Animated Tab Switcher */}
      <header className="border-b border-[#E7E2D8] pb-9">
        <p className="inline-flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.16em] text-[#B89552] uppercase">
          <span aria-hidden="true" className="h-px w-8 bg-[#B89552]" />
          {t(UI_TRANSLATIONS.works.eyebrow)}
        </p>
        <InteractiveHeading
          as="h1"
          className="font-editorial mt-3 text-4xl font-semibold sm:text-5xl"
        >
          {t(UI_TRANSLATIONS.works.heading)}
        </InteractiveHeading>
        <p className="mt-4 max-w-2xl text-[15px] leading-[1.8] text-[#57534E]">
          {t(UI_TRANSLATIONS.works.lead)}
        </p>

        {/* Shared-Layout Animated Switcher */}
        <div
          className="mt-8 inline-flex rounded-xl border border-[#E7E2D8] bg-white p-1 shadow-2xs"
          role="tablist"
          aria-label={t(UI_TRANSLATIONS.works.heading)}
        >
          <motion.button
            type="button"
            role="tab"
            aria-selected={activeTab === 'publications'}
            whileTap={{ scale: 0.97 }}
            onClick={() => setActiveTab('publications')}
            className={`relative inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              activeTab === 'publications'
                ? 'text-[#FBF9F5]'
                : 'text-[#57534E] hover:text-[#141413]'
            }`}
          >
            {activeTab === 'publications' && (
              <motion.span
                layoutId="worksLuxuryTabBg"
                transition={SPRING_SNAPPY}
                className="absolute inset-0 rounded-lg bg-[#0B1F2A]"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[#B89552]" />
              {t(UI_TRANSLATIONS.works.tabPublications)}
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] ${
                  activeTab === 'publications'
                    ? 'bg-white/15 text-[#FBF9F5]'
                    : 'bg-[#FBF9F5] text-[#57534E]'
                }`}
              >
                {PUBLICATIONS_LIST.length}
              </span>
            </span>
          </motion.button>

          <motion.button
            type="button"
            role="tab"
            aria-selected={activeTab === 'opinions'}
            whileTap={{ scale: 0.97 }}
            onClick={() => setActiveTab('opinions')}
            className={`relative inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              activeTab === 'opinions'
                ? 'text-[#FBF9F5]'
                : 'text-[#57534E] hover:text-[#141413]'
            }`}
          >
            {activeTab === 'opinions' && (
              <motion.span
                layoutId="worksLuxuryTabBg"
                transition={SPRING_SNAPPY}
                className="absolute inset-0 rounded-lg bg-[#0B1F2A]"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-2">
              <Feather className="h-4 w-4 text-[#B89552]" />
              {t(UI_TRANSLATIONS.works.tabOpinions)}
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] ${
                  activeTab === 'opinions'
                    ? 'bg-white/15 text-[#FBF9F5]'
                    : 'bg-[#FBF9F5] text-[#57534E]'
                }`}
              >
                {OPINIONS_LIST.length}
              </span>
            </span>
          </motion.button>
        </div>
      </header>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.26, ease: LUXURY_EASE }}
        >
          {activeTab === 'publications' ? <Publications /> : <Opinions />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
