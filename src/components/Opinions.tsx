import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, BookOpen, Calendar, Clock, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useContent } from '../context/ContentContext';
import { PROFILE_META } from '../data/profile';
import { UI_TRANSLATIONS } from '../data/translations';
import { OpinionArticle } from '../types/portfolio';
import { formatLocalizedReadingTime, formatLocalizedTerm } from '../utils/i18nDisplay';
import { LUXURY_EASE } from './MotionPrimitives';

export const Opinions: React.FC = () => {
  const { lang, t } = useLanguage();
  const { opinions } = useContent();
  const [selectedArticle, setSelectedArticle] = useState<OpinionArticle | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedArticle(null);
    };
    if (selectedArticle) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [selectedArticle]);

  return (
    <div className="space-y-5">
      {opinions.map((article, idx) => (
        <motion.article
          key={article.id}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.48, delay: idx * 0.06, ease: LUXURY_EASE }}
          whileHover={{ y: -2 }}
          onClick={() => setSelectedArticle(article)}
          className="luxury-card-hover group cursor-pointer rounded-xl border border-[#E7E2D8] bg-white p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#57534E]">
            <span className="rounded-full border border-[#B89552]/35 bg-[#F6EFE2] px-3 py-0.5 font-semibold text-[#0B1F2A]">
              {formatLocalizedTerm(t(article.category), lang)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#B89552]" />
              {t(article.date)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#B89552]" />
              {formatLocalizedReadingTime(t(article.readingTime), lang)}
            </span>
          </div>

          <h2 className="font-editorial mt-4 text-2xl leading-snug font-semibold text-[#141413] transition-colors group-hover:text-[#0B1F2A] sm:text-3xl">
            {t(article.title)}
          </h2>

          <p className="mt-2 text-sm font-medium text-[#B89552]">{t(article.subtitle)}</p>

          <p className="mt-3 text-sm leading-relaxed text-[#57534E]">{t(article.excerpt)}</p>

          <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#0B1F2A] transition-transform group-hover:translate-x-1">
            {t(UI_TRANSLATIONS.works.readEssay)}
            <ArrowRight className="h-3.5 w-3.5 text-[#B89552]" />
          </div>
        </motion.article>
      ))}

      {/* Distraction-Free Editorial Reader Modal */}
      {createPortal(
        <AnimatePresence>
          {selectedArticle && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F2A]/60 p-3 backdrop-blur-[2px] sm:p-6"
              role="dialog"
              aria-modal="true"
              aria-labelledby="opinion-reader-title"
              onClick={() => setSelectedArticle(null)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 10 }}
                transition={{ duration: 0.26, ease: LUXURY_EASE }}
                className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#E7E2D8] bg-[#FBF9F5] shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E7E2D8] bg-[#FBF9F5]/95 px-6 py-4 backdrop-blur-xs">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#0B1F2A]">
                    <BookOpen className="h-4 w-4 text-[#B89552]" />
                    <span>{formatLocalizedTerm(t(selectedArticle.category), lang)}</span>
                    <span className="text-[#E7E2D8]">•</span>
                    <span className="font-normal text-[#57534E]">
                      {formatLocalizedReadingTime(t(selectedArticle.readingTime), lang)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedArticle(null)}
                    aria-label={t(UI_TRANSLATIONS.works.close)}
                    className="rounded-md p-1.5 text-[#57534E] transition-colors hover:bg-white hover:text-[#141413]"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="bg-white px-6 py-8 sm:px-12 sm:py-11">
                  <p className="text-xs font-medium tracking-wide text-[#B89552] uppercase">
                    {t(selectedArticle.date)}
                  </p>
                  <h2
                    id="opinion-reader-title"
                    className="font-editorial mt-2.5 text-3xl leading-tight font-semibold text-[#0B1F2A] sm:text-4xl"
                  >
                    {t(selectedArticle.title)}
                  </h2>
                  <p className="mt-3 text-base leading-relaxed text-[#57534E]">
                    {t(selectedArticle.subtitle)}
                  </p>

                  <div className="mt-6 flex items-center gap-3 border-y border-[#E7E2D8] py-4">
                    <img
                      src={PROFILE_META.portraitUrl}
                      alt={t(PROFILE_META.portraitAlt)}
                      className="h-11 w-11 rounded-full border border-[#B89552]/40 object-cover object-[50%_15%]"
                    />
                    <div>
                      <p className="text-sm font-semibold text-[#141413]">{PROFILE_META.name}</p>
                      <p className="text-xs text-[#57534E]">{t(PROFILE_META.tagline)}</p>
                    </div>
                  </div>

                  <div className="mt-8 space-y-5 text-[15px] leading-[1.9] text-[#141413]">
                    {t(selectedArticle.paragraphs).map((paragraph, idx) => (
                      <p key={idx}>{paragraph}</p>
                    ))}
                  </div>

                  <div className="mt-9 rounded-xl border border-[#B89552]/30 bg-[#FBF9F5] p-6">
                    <p className="text-[11px] font-bold tracking-[0.14em] text-[#B89552] uppercase">
                      {t(UI_TRANSLATIONS.works.keyTakeaways)}
                    </p>
                    <ul className="mt-3.5 space-y-2.5 text-sm leading-relaxed text-[#141413]">
                      {t(selectedArticle.keyTakeaways).map((point, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B89552]" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8 flex justify-end">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => setSelectedArticle(null)}
                      className="rounded-lg bg-[#0B1F2A] px-5 py-2.5 text-xs font-semibold text-[#FBF9F5] transition-colors hover:bg-[#133142]"
                    >
                      {t(UI_TRANSLATIONS.works.finishReading)}
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
};
