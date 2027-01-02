import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Search,
  Share2,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useContent } from '../context/ContentContext';
import { PROFILE_META } from '../data/profile';
import { UI_TRANSLATIONS } from '../data/translations';
import { trackVisitorEvent } from '../services/cmsApi';
import { PublicationCategoryKey, PublicationItem } from '../types/portfolio';
import { triggerPublicationDownload } from '../utils/pdfDownload';
import { LUXURY_EASE, SPRING_SNAPPY } from './MotionPrimitives';

const CATEGORY_KEYS: PublicationCategoryKey[] = ['all', 'journal', 'book', 'module'];

function buildWhatsAppShareUrl(pub: PublicationItem, lang: 'id' | 'en'): string {
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://www.adeheryana-doktor.com';
  const rawPdf = (pub.pdfPath || '').trim();
  let shareLink = `${origin}${lang === 'id' ? '/id/karya' : '/karya'}`;
  if (rawPdf.startsWith('http://') || rawPdf.startsWith('https://')) {
    shareLink = rawPdf;
  } else if (rawPdf.startsWith('/')) {
    shareLink = `${origin}${rawPdf}`;
  } else if (pub.externalUrl && pub.externalUrl.startsWith('http')) {
    shareLink = pub.externalUrl;
  }

  const title = pub.title[lang] || pub.title.id;
  const text =
    lang === 'id'
      ? `Halo, berikut tautan karya ilmiah / modul PDF dari Dr. Ade Heryana, S.St, M.KM:\n\n*${title}* (${pub.year})\n${shareLink}`
      : `Hello, here is a publication / PDF module by Dr. Ade Heryana, S.St, M.KM:\n\n*${title}* (${pub.year})\n${shareLink}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export const Publications: React.FC = () => {
  const { lang, t } = useLanguage();
  const { publications: curatedPublications } = useContent();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<PublicationCategoryKey>('all');
  const [previewPub, setPreviewPub] = useState<PublicationItem | null>(null);
  const [downloadedId, setDownloadedId] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(12);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewPub(null);
    };
    if (previewPub) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [previewPub]);

  const allPublications = curatedPublications;

  const filteredPublications = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return allPublications.filter((pub) => {
      const matchesCategory =
        selectedCategory === 'all' || pub.categoryKey === selectedCategory;
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        pub.title.id.toLowerCase().includes(query) ||
        pub.title.en.toLowerCase().includes(query) ||
        pub.publisher.id.toLowerCase().includes(query) ||
        pub.publisher.en.toLowerCase().includes(query) ||
        pub.abstract[lang].toLowerCase().includes(query) ||
        pub.doiOrIsbn.toLowerCase().includes(query) ||
        pub.keywords[lang].some((kw) => kw.toLowerCase().includes(query)) ||
        String(pub.year).includes(query)
      );
    });
  }, [allPublications, searchQuery, selectedCategory, lang]);

  useEffect(() => {
    setVisibleCount(12);
  }, [searchQuery, selectedCategory]);

  const visiblePublications = useMemo(
    () => filteredPublications.slice(0, visibleCount),
    [filteredPublications, visibleCount]
  );

  const handleDownload = async (pub: PublicationItem) => {
    await triggerPublicationDownload(pub, lang);
    trackVisitorEvent('pdf_download', '/karya', pub.title.id);
    setDownloadedId(pub.id);
    setTimeout(() => {
      setDownloadedId((current) => (current === pub.id ? null : current));
    }, 2500);
  };

  return (
    <div className="space-y-8">
      {/* Verified Publications Bar & Academic Profiles */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E7E2D8] bg-[#FBF9F5] px-4 py-3 text-xs">
        <div className="flex items-center gap-2 text-[#57534E]">
          <FileText className="h-3.5 w-3.5 text-[#B89552]" />
          <span className="font-medium text-[#0B1F2A]">
            {t(UI_TRANSLATIONS.works.showingPrefix)} {curatedPublications.length}{' '}
            {t(UI_TRANSLATIONS.works.showingSuffix)}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {PROFILE_META.academicLinks
            .filter((l) => l.type !== 'email')
            .map((link) => (
              <a
                key={link.label}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#0B1F2A] transition-colors hover:text-[#B89552]"
              >
                {link.label.replace(' Kemdikbudristek', '')}
                <ArrowUpRight className="h-3 w-3 text-[#B89552]" />
              </a>
            ))}
        </div>
      </div>

      {/* Search + Category Filter Bar */}
      <div className="flex flex-col gap-4 rounded-xl border border-[#E7E2D8] bg-white p-4 sm:p-5">
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#57534E]/60"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t(UI_TRANSLATIONS.works.searchPlaceholder)}
            aria-label={t(UI_TRANSLATIONS.works.searchPlaceholder)}
            className="w-full rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] py-2.5 pr-4 pl-10 text-sm text-[#141413] placeholder:text-[#57534E]/60 transition-colors focus:border-[#B89552] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2" role="group">
            {CATEGORY_KEYS.map((key) => {
              const isActive = selectedCategory === key;
              return (
                <motion.button
                  key={key}
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setSelectedCategory(key)}
                  className={`relative rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    isActive
                      ? 'text-[#FBF9F5]'
                      : 'border border-[#E7E2D8] bg-[#FBF9F5] text-[#57534E] hover:border-[#B89552]/60 hover:text-[#141413]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="pubLuxuryCategoryPill"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-full bg-[#0B1F2A]"
                    />
                  )}
                  <span className="relative z-10">
                    {t(UI_TRANSLATIONS.works.categories[key])}
                  </span>
                </motion.button>
              );
            })}
          </div>
          <p className="text-xs text-[#57534E]">
            {t(UI_TRANSLATIONS.works.showingPrefix)}{' '}
            <span className="font-semibold text-[#141413]">{filteredPublications.length}</span>{' '}
            {t(UI_TRANSLATIONS.works.showingOf)} {allPublications.length}{' '}
            {t(UI_TRANSLATIONS.works.showingSuffix)}
          </p>
        </div>
      </div>

      {/* Publication List */}
      {filteredPublications.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-dashed border-[#E7E2D8] bg-white px-6 py-12 text-center"
        >
          <FileText className="mx-auto h-8 w-8 text-[#B89552]" />
          <p className="mt-3 font-medium text-[#141413]">
            {t(UI_TRANSLATIONS.works.emptyTitle)}
          </p>
          <p className="mt-1 text-sm text-[#57534E]">
            {t(UI_TRANSLATIONS.works.emptySubtitle)}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
            }}
            className="mt-4 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-4 py-2 text-xs font-semibold text-[#0B1F2A] hover:border-[#B89552]"
          >
            {t(UI_TRANSLATIONS.works.resetFilter)}
          </button>
        </motion.div>
      ) : (
        <motion.div layout className="space-y-4">
          <AnimatePresence mode="popLayout">
            {visiblePublications.map((pub) => {
              const isDownloaded = downloadedId === pub.id;
              const isCrossref = pub.source === 'crossref' && Boolean(pub.externalUrl);
              return (
                <motion.article
                  key={pub.id}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.3, ease: LUXURY_EASE }}
                  whileHover={{ y: -2 }}
                  className="luxury-card-hover rounded-xl border border-[#E7E2D8] bg-white p-6 sm:p-7"
                >
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 flex-1 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="rounded-full border border-[#B89552]/35 bg-[#F6EFE2] px-3 py-0.5 font-semibold text-[#0B1F2A]">
                          {t(UI_TRANSLATIONS.works.categories[pub.categoryKey])}
                        </span>
                        {pub.source === 'crossref' && (
                          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                            {t(UI_TRANSLATIONS.works.syncBadge)}
                          </span>
                        )}
                        <span className="font-semibold text-[#B89552]">{pub.year}</span>
                        <span className="text-[#E7E2D8]">•</span>
                        <span className="font-medium text-[#57534E]">{t(pub.publisher)}</span>
                      </div>

                      <h2 className="font-editorial text-2xl leading-snug font-semibold text-[#141413]">
                        {t(pub.title)}
                      </h2>

                      <p className="text-xs text-[#57534E]">
                        <span className="font-medium text-[#141413]">{pub.authors}</span> ·{' '}
                        {t(pub.pages)} · <span className="font-mono text-[11px]">{pub.doiOrIsbn}</span>
                      </p>

                      <p className="line-clamp-3 text-sm leading-relaxed text-[#57534E]">
                        {t(pub.abstract)}
                      </p>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {t(pub.keywords).map((kw) => (
                          <span
                            key={kw}
                            className="rounded-full border border-[#E7E2D8] bg-[#FBF9F5] px-2.5 py-0.5 text-[11px] text-[#57534E]"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Action Column */}
                    <div className="flex shrink-0 flex-row items-center gap-2.5 lg:w-44 lg:flex-col lg:items-stretch">
                      {isCrossref && pub.externalUrl ? (
                        <motion.a
                          href={pub.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          whileHover={{ y: -1 }}
                          whileTap={{ scale: 0.97 }}
                          className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#0B1F2A] px-4 py-2.5 text-xs font-semibold text-[#FBF9F5] transition-colors hover:bg-[#133142] lg:flex-none"
                        >
                          <ExternalLink className="h-3.5 w-3.5 text-[#B89552]" />
                          {t(UI_TRANSLATIONS.works.openDoi)}
                        </motion.a>
                      ) : (
                        <motion.button
                          type="button"
                          whileHover={{ y: -1 }}
                          whileTap={{ scale: 0.97 }}
                          onClick={() => handleDownload(pub)}
                          className={`inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition-colors lg:flex-none ${
                            isDownloaded
                              ? 'bg-emerald-800 text-white'
                              : 'bg-[#0B1F2A] text-[#FBF9F5] hover:bg-[#133142]'
                          }`}
                        >
                          {isDownloaded ? (
                            <>
                              <CheckCircle2 className="h-4 w-4" />
                              {t(UI_TRANSLATIONS.works.downloaded)}
                            </>
                          ) : (
                            <>
                              <Download className="h-4 w-4 text-[#B89552]" />
                              {t(UI_TRANSLATIONS.works.downloadPdf)}
                            </>
                          )}
                        </motion.button>
                      )}

                      <motion.button
                        type="button"
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setPreviewPub(pub)}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-4 py-2.5 text-xs font-semibold text-[#141413] transition-colors hover:border-[#B89552] hover:bg-white lg:flex-none"
                      >
                        <Eye className="h-4 w-4 text-[#B89552]" />
                        {t(UI_TRANSLATIONS.works.preview)}
                      </motion.button>

                      <motion.a
                        href={buildWhatsAppShareUrl(pub, lang)}
                        target="_blank"
                        rel="noopener noreferrer"
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.97 }}
                        aria-label={t({
                          id: 'Bagikan modul PDF via WhatsApp',
                          en: 'Share PDF via WhatsApp',
                        })}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 px-4 py-2 text-xs font-semibold text-emerald-800 transition-colors hover:border-emerald-400 hover:bg-emerald-100/80 lg:flex-none"
                      >
                        <Share2 className="h-3.5 w-3.5" />
                        {t({ id: 'Share WA', en: 'Share WA' })}
                      </motion.a>

                      <span className="hidden text-center text-[11px] text-[#57534E]/75 lg:block">
                        {isCrossref ? 'DOI Verified' : `PDF · ${pub.fileSize}`}
                      </span>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>

          {filteredPublications.length > visibleCount && (
            <div className="flex justify-center pt-4">
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setVisibleCount((c) => c + 12)}
                className="inline-flex items-center gap-2 rounded-lg border border-[#B89552]/50 bg-white px-6 py-2.5 text-xs font-semibold text-[#0B1F2A] shadow-2xs transition-colors hover:border-[#B89552] hover:bg-[#F6EFE2]"
              >
                {lang === 'id'
                  ? `Tampilkan Lebih Banyak (${filteredPublications.length - visibleCount} tersisa)`
                  : `Load More Works (${filteredPublications.length - visibleCount} remaining)`}
              </motion.button>
            </div>
          )}
        </motion.div>
      )}

      {/* Full External Archive Banner */}
      <div className="rounded-xl border border-[#E7E2D8] bg-white p-6 sm:p-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-editorial text-xl font-semibold text-[#0B1F2A]">
              {t(UI_TRANSLATIONS.works.archiveMoreTitle)}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#57534E]">
              {t(UI_TRANSLATIONS.works.archiveMoreSubtitle)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {PROFILE_META.academicLinks
              .filter((l) => l.type !== 'email')
              .map((link) => (
                <a
                  key={link.label}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-3.5 py-2 text-xs font-semibold text-[#0B1F2A] transition-colors hover:border-[#B89552] hover:bg-white"
                >
                  {link.label.replace(' Kemdikbudristek', '')}
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#B89552]" />
                </a>
              ))}
          </div>
        </div>
      </div>

      {/* PDF / Citation Preview Modal */}
      {createPortal(
        <AnimatePresence>
          {previewPub && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F2A]/55 p-4 backdrop-blur-[2px]"
              role="dialog"
              aria-modal="true"
              aria-labelledby="pdf-modal-title"
              onClick={() => setPreviewPub(null)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 14 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 10 }}
                transition={{ duration: 0.26, ease: LUXURY_EASE }}
                className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E7E2D8] bg-white shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="sticky top-0 flex items-center justify-between border-b border-[#E7E2D8] bg-white/95 px-6 py-4 backdrop-blur-xs">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#0B1F2A]">
                    <FileText className="h-4 w-4 text-[#B89552]" />
                    <span>{t(UI_TRANSLATIONS.works.previewHeader)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreviewPub(null)}
                    aria-label={t(UI_TRANSLATIONS.works.close)}
                    className="rounded-md p-1.5 text-[#57534E] transition-colors hover:bg-[#FBF9F5] hover:text-[#141413]"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="bg-[#FBF9F5] p-6">
                  <div className="rounded-xl border border-[#E7E2D8] bg-white p-6 sm:p-8">
                    <div className="flex items-center justify-between border-b border-[#E7E2D8] pb-3 text-[11px] font-semibold tracking-wider text-[#57534E] uppercase">
                      <span>
                        {t(UI_TRANSLATIONS.works.categories[previewPub.categoryKey])} ·{' '}
                        {previewPub.year}
                      </span>
                      <span>{t(previewPub.pages)}</span>
                    </div>

                    <h3
                      id="pdf-modal-title"
                      className="font-editorial mt-5 text-2xl leading-snug font-semibold text-[#0B1F2A]"
                    >
                      {t(previewPub.title)}
                    </h3>

                    <p className="mt-3 text-sm font-medium text-[#141413]">{previewPub.authors}</p>
                    <p className="mt-1 text-xs text-[#57534E]">
                      {t(previewPub.publisher)} · {previewPub.doiOrIsbn}
                    </p>

                    <div className="mt-6 border-t border-[#E7E2D8]/80 pt-5">
                      <p className="text-[11px] font-bold tracking-[0.14em] text-[#B89552] uppercase">
                        {t(UI_TRANSLATIONS.works.abstractLabel)}
                      </p>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#141413]">
                        {t(previewPub.abstract)}
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-1.5">
                      {t(previewPub.keywords).map((kw) => (
                        <span
                          key={kw}
                          className="rounded-full border border-[#B89552]/30 bg-[#F6EFE2] px-2.5 py-0.5 text-xs font-medium text-[#0B1F2A]"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E7E2D8] bg-white px-6 py-4">
                  <p className="font-mono text-xs text-[#57534E]">{previewPub.doiOrIsbn}</p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setPreviewPub(null)}
                      className="rounded-lg border border-[#E7E2D8] px-4 py-2 text-xs font-semibold text-[#57534E] hover:bg-[#FBF9F5]"
                    >
                      {t(UI_TRANSLATIONS.works.close)}
                    </button>
                    {previewPub.externalUrl && (
                      <a
                        href={previewPub.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#B89552] bg-[#F6EFE2] px-4 py-2 text-xs font-semibold text-[#0B1F2A] hover:bg-[#efe4ce]"
                      >
                        <ExternalLink className="h-3.5 w-3.5 text-[#B89552]" />
                        {t(UI_TRANSLATIONS.works.openDoi)}
                      </a>
                    )}
                    <a
                      href={buildWhatsAppShareUrl(previewPub, lang)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800 transition-colors hover:border-emerald-400 hover:bg-emerald-100"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      {t({ id: 'Share WA', en: 'Share WA' })}
                    </a>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => handleDownload(previewPub)}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#0B1F2A] px-4 py-2 text-xs font-semibold text-[#FBF9F5] hover:bg-[#133142]"
                    >
                      <Download className="h-4 w-4 text-[#B89552]" />
                      {t(UI_TRANSLATIONS.works.downloadPdf)}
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
