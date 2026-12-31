import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Building2, Calendar, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { OngoingActivity } from '../types/portfolio';
import { formatLocalizedPeriod, formatLocalizedTerm } from '../utils/i18nDisplay';
import { ActivityProgressBadge } from './ActivityProgressBadge';
import { LUXURY_EASE } from './MotionPrimitives';

interface ActivityDetailModalProps {
  activity: OngoingActivity | null;
  onClose: () => void;
}

export const ActivityDetailModal: React.FC<ActivityDetailModalProps> = ({
  activity,
  onClose,
}) => {
  const { lang, t } = useLanguage();

  useEffect(() => {
    if (!activity) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [activity, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {activity && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F2A]/65 p-4 backdrop-blur-[3px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="activity-modal-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.28, ease: LUXURY_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#E7E2D8] bg-white shadow-2xl"
          >
            {/* Full Photo Preview */}
            {activity.photoUrl && (
              <div className="relative bg-[#0B1F2A]/5">
                <img
                  src={activity.photoUrl}
                  alt={t(activity.title)}
                  decoding="async"
                  className="max-h-[420px] w-full object-contain bg-[#FBF9F5]"
                />
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t({ id: 'Tutup', en: 'Close' })}
                  className="absolute top-3.5 right-3.5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E7E2D8] bg-white/95 text-[#0B1F2A] shadow-sm transition-colors hover:border-[#B89552] hover:bg-[#0B1F2A] hover:text-[#FBF9F5]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-full border border-[#B89552]/35 bg-[#F6EFE2] px-3 py-0.5 text-xs font-semibold text-[#0B1F2A]">
                    {formatLocalizedTerm(t(activity.category), lang)}
                  </span>
                  <ActivityProgressBadge status={activity.progressStatus} variant="pill" />
                </div>

                {!activity.photoUrl && (
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label={t({ id: 'Tutup', en: 'Close' })}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E7E2D8] bg-[#FBF9F5] text-[#57534E] transition-colors hover:border-[#B89552] hover:text-[#0B1F2A]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <h3
                id="activity-modal-title"
                className="font-editorial mt-4 text-2xl leading-snug font-semibold text-[#0B1F2A] sm:text-3xl"
              >
                {t(activity.title)}
              </h3>

              <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-y border-[#E7E2D8]/80 py-3 text-xs text-[#57534E]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#0B1F2A]">
                  <Building2 className="h-3.5 w-3.5 text-[#B89552]" />
                  {t(activity.partner)}
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-[#57534E]">
                  <Calendar className="h-3.5 w-3.5 text-[#B89552]" />
                  {formatLocalizedPeriod(t(activity.period), lang)}
                </span>
              </div>

              <p className="mt-5 whitespace-pre-line text-sm leading-[1.85] text-[#141413]/90 sm:text-[15px]">
                {t(activity.description)}
              </p>

              <div className="mt-7 flex justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-5 py-2 text-xs font-semibold text-[#0B1F2A] transition-colors hover:border-[#B89552] hover:bg-[#0B1F2A] hover:text-[#FBF9F5]"
                >
                  {t({ id: 'Tutup', en: 'Close' })}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};
