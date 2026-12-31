import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  Facebook,
  GraduationCap,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Send,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useContent } from '../context/ContentContext';
import { PROFILE_META } from '../data/profile';
import { UI_TRANSLATIONS } from '../data/translations';
import { SEO } from './SEO';
import { ActivityProgressBadge } from './ActivityProgressBadge';
import { ActivityDetailModal } from './ActivityDetailModal';
import { OngoingActivity } from '../types/portfolio';
import { formatLocalizedPeriod, formatLocalizedTerm } from '../utils/i18nDisplay';
import { InteractiveHeading, LUXURY_EASE, Reveal } from './MotionPrimitives';

interface FormState {
  name: string;
  email: string;
  subject: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
  submit?: string;
}

export const ActivitiesContact: React.FC = () => {
  const { lang, t } = useLanguage();
  const { activities } = useContent();
  const [selectedActivity, setSelectedActivity] = useState<OngoingActivity | null>(null);
  const [form, setForm] = useState<FormState>({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showToast, setShowToast] = useState(false);

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      nextErrors.name = t(UI_TRANSLATIONS.contact.errors.name);
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = t(UI_TRANSLATIONS.contact.errors.email);
    }
    if (!form.subject.trim() || form.subject.trim().length < 4) {
      nextErrors.subject = t(UI_TRANSLATIONS.contact.errors.subject);
    }
    if (!form.message.trim() || form.message.trim().length < 15) {
      nextErrors.message = t(UI_TRANSLATIONS.contact.errors.message);
    }
    return nextErrors;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    const web3FormsKey = import.meta.env.VITE_WEB3FORMS_KEY as string | undefined;

    try {
      if (web3FormsKey && web3FormsKey.trim().length > 0) {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            access_key: web3FormsKey.trim(),
            name: form.name.trim(),
            email: form.email.trim(),
            subject: `[Portfolio] ${form.subject.trim()}`,
            message: form.message.trim(),
            from_name: 'Portfolio Dr. Ade Heryana',
          }),
        });
        const data = (await res.json()) as { success?: boolean };
        if (!res.ok || !data.success) {
          throw new Error('Web3Forms submission failed');
        }
      } else {
        // Graceful static demo fallback when VITE_WEB3FORMS_KEY is not configured
        await new Promise((resolve) => setTimeout(resolve, 400));
      }

      setForm({ name: '', email: '', subject: '', message: '' });
      setShowToast(true);
      setTimeout(() => setShowToast(false), 5000);
    } catch {
      setErrors({ submit: t(UI_TRANSLATIONS.contact.errors.submitFailed) });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderLinkIcon = (type: string) => {
    switch (type) {
      case 'linkedin':
        return <Linkedin className="h-4 w-4 text-[#B89552]" />;
      case 'instagram':
        return <Instagram className="h-4 w-4 text-[#B89552]" />;
      case 'facebook':
        return <Facebook className="h-4 w-4 text-[#B89552]" />;
      case 'email':
        return <Mail className="h-4 w-4 text-[#B89552]" />;
      case 'scholar':
      case 'sinta':
        return <GraduationCap className="h-4 w-4 text-[#B89552]" />;
      default:
        return <ExternalLink className="h-4 w-4 text-[#B89552]" />;
    }
  };

  return (
    <div className="space-y-16 pt-10 sm:pt-14">
      <SEO
        title={t(UI_TRANSLATIONS.seo.contact.title)}
        description={t(UI_TRANSLATIONS.seo.contact.description)}
        path="/kontak"
        breadcrumbName={t(UI_TRANSLATIONS.nav.contact)}
      />

      {/* Section 1: Ongoing Activities */}
      <section aria-labelledby="heading-activities">
        <header className="border-b border-[#E7E2D8] pb-8">
          <p className="inline-flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.16em] text-[#B89552] uppercase">
            <span aria-hidden="true" className="h-px w-8 bg-[#B89552]" />
            {t(UI_TRANSLATIONS.contact.activitiesEyebrow)}
          </p>
          <InteractiveHeading
            as="h1"
            id="heading-activities"
            className="font-editorial mt-3 text-4xl font-semibold sm:text-5xl"
          >
            {t(UI_TRANSLATIONS.contact.activitiesHeading)}
          </InteractiveHeading>
          <p className="mt-4 max-w-2xl text-[15px] leading-[1.8] text-[#57534E]">
            {t(UI_TRANSLATIONS.contact.activitiesLead)}
          </p>
        </header>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {activities.map((activity, idx) => (
            <motion.article
              key={activity.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: idx * 0.06, ease: LUXURY_EASE }}
              whileHover={{ y: -3 }}
              className="luxury-card-hover flex flex-col justify-between rounded-xl border border-[#E7E2D8] bg-white p-6 sm:p-7"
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
                      className="h-48 w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                    />
                  </button>
                )}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full border border-[#B89552]/35 bg-[#F6EFE2] px-3 py-0.5 text-xs font-semibold text-[#0B1F2A]">
                    {formatLocalizedTerm(t(activity.category), lang)}
                  </span>
                  <ActivityProgressBadge status={activity.progressStatus} variant="pill" />
                </div>

                <h2 className="font-editorial mt-4 text-2xl leading-snug font-semibold text-[#141413]">
                  {t(activity.title)}
                </h2>

                <p className="mt-2.5 text-sm leading-relaxed text-[#57534E]">
                  {t(activity.description)}
                </p>
              </div>

              <div className="mt-5 flex items-end justify-between gap-3 border-t border-[#E7E2D8]/80 pt-4 text-xs">
                <div>
                  <p className="font-semibold text-[#0B1F2A]">{t(activity.partner)}</p>
                  <p className="mt-1 font-semibold text-[#B89552]">
                    {formatLocalizedPeriod(t(activity.period), lang)}
                  </p>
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

      {/* Section 2: Contact & Academic Profiles */}
      <section aria-labelledby="heading-contact" className="border-t border-[#E7E2D8] pt-14">
        <Reveal>
          <div className="mb-9">
            <p className="text-[11px] font-semibold tracking-[0.16em] text-[#B89552] uppercase">
              {t(UI_TRANSLATIONS.contact.contactEyebrow)}
            </p>
            <InteractiveHeading
              as="h2"
              id="heading-contact"
              className="font-editorial mt-2 text-3xl font-semibold sm:text-4xl"
            >
              {t(UI_TRANSLATIONS.contact.contactHeading)}
            </InteractiveHeading>
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#57534E]">
              {t(UI_TRANSLATIONS.contact.contactLead)}
            </p>
          </div>
        </Reveal>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left Column: Direct Contact Info + Academic Links */}
          <Reveal delay={0.05} className="space-y-6 lg:col-span-5">
            <div className="rounded-xl border border-[#E7E2D8] bg-white p-6">
              <h3 className="font-editorial text-xl font-semibold text-[#0B1F2A]">
                {t(UI_TRANSLATIONS.contact.directInfoTitle)}
              </h3>
              <ul className="mt-4 space-y-4 text-sm text-[#57534E]">
                <li className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#B89552]" />
                  <div>
                    <p className="text-xs font-semibold text-[#141413]">
                      {t(UI_TRANSLATIONS.contact.emailLabel)}
                    </p>
                    <a
                      href={`mailto:${PROFILE_META.email}`}
                      className="text-sm text-[#0B1F2A] transition-colors hover:text-[#B89552]"
                    >
                      {PROFILE_META.email}
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B89552]" />
                  <div>
                    <p className="text-xs font-semibold text-[#141413]">
                      {t(UI_TRANSLATIONS.contact.locationLabel)}
                    </p>
                    <p>{t(PROFILE_META.affiliation)}</p>
                    <p className="text-xs text-[#57534E]/80">{t(PROFILE_META.location)}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#B89552]" />
                  <div>
                    <p className="text-xs font-semibold text-[#141413]">
                      {t(UI_TRANSLATIONS.contact.hoursLabel)}
                    </p>
                    <p>{t(PROFILE_META.officeHours)}</p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-[#E7E2D8] bg-white p-6">
              <h3 className="font-editorial text-xl font-semibold text-[#0B1F2A]">
                {t(UI_TRANSLATIONS.contact.profilesTitle)}
              </h3>
              <div className="mt-4 space-y-2.5">
                {PROFILE_META.academicLinks.map((link) => (
                  <motion.a
                    key={link.label}
                    href={link.url}
                    target={link.type === 'email' ? undefined : '_blank'}
                    rel={link.type === 'email' ? undefined : 'noopener noreferrer'}
                    whileHover={{ x: 3 }}
                    transition={{ duration: 0.2 }}
                    className="group flex items-center justify-between rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-4 py-3 transition-colors hover:border-[#B89552]/65 hover:bg-white"
                  >
                    <div className="flex items-center gap-3">
                      {renderLinkIcon(link.type)}
                      <div>
                        <p className="text-xs font-semibold text-[#141413] group-hover:text-[#0B1F2A]">
                          {link.label}
                        </p>
                        <p className="text-[11px] text-[#57534E]">{t(link.handle)}</p>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-[#B89552] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </motion.a>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[#E7E2D8] bg-white p-6">
              <h3 className="font-editorial text-xl font-semibold text-[#0B1F2A]">
                {t({ id: 'Media Sosial Resmi', en: 'Official Social Media' })}
              </h3>
              <div className="mt-4 space-y-2.5">
                {PROFILE_META.socialLinks.map((social) => {
                  const isMobile =
                    typeof navigator !== 'undefined' &&
                    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
                  const openInNewTab = !(isMobile && social.platform === 'linkedin');
                  return (
                    <motion.a
                      key={social.platform}
                      href={social.url}
                      target={openInNewTab ? '_blank' : undefined}
                      rel={openInNewTab ? 'noopener noreferrer' : undefined}
                      whileHover={{ x: 3 }}
                      transition={{ duration: 0.2 }}
                      className="group flex items-center justify-between rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] px-4 py-3 transition-colors hover:border-[#B89552]/65 hover:bg-white"
                    >
                      <div className="flex items-center gap-3">
                        {renderLinkIcon(social.platform)}
                        <div>
                          <p className="text-xs font-semibold text-[#141413] group-hover:text-[#0B1F2A]">
                            {social.label}
                          </p>
                          <p className="text-[11px] text-[#57534E]">{social.handle}</p>
                        </div>
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-[#B89552] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </motion.a>
                  );
                })}
              </div>
            </div>
          </Reveal>

          {/* Right Column: Minimalist Contact Form (Web3Forms Ready) */}
          <Reveal delay={0.12} className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-xl border border-[#E7E2D8] bg-white p-6 sm:p-8"
            >
              <h3 className="font-editorial text-2xl font-semibold text-[#0B1F2A]">
                {t(UI_TRANSLATIONS.contact.formTitle)}
              </h3>
              <p className="mt-1.5 text-xs text-[#57534E]">
                {t(UI_TRANSLATIONS.contact.formSubtitle)}
              </p>

              <div className="mt-6 space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold text-[#141413]"
                    >
                      {t(UI_TRANSLATIONS.contact.fieldName)}{' '}
                      <span className="text-[#B89552]">*</span>
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={form.name}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, name: e.target.value }));
                        if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                      }}
                      placeholder={t(UI_TRANSLATIONS.contact.placeholderName)}
                      aria-invalid={Boolean(errors.name)}
                      className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#141413] placeholder:text-[#57534E]/55 transition-colors focus:outline-none ${
                        errors.name
                          ? 'border-red-400 bg-red-50/40 focus:border-red-600'
                          : 'border-[#E7E2D8] bg-[#FBF9F5] focus:border-[#B89552] focus:bg-white'
                      }`}
                    />
                    {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold text-[#141413]"
                    >
                      {t(UI_TRANSLATIONS.contact.fieldEmail)}{' '}
                      <span className="text-[#B89552]">*</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, email: e.target.value }));
                        if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      placeholder={t(UI_TRANSLATIONS.contact.placeholderEmail)}
                      aria-invalid={Boolean(errors.email)}
                      className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#141413] placeholder:text-[#57534E]/55 transition-colors focus:outline-none ${
                        errors.email
                          ? 'border-red-400 bg-red-50/40 focus:border-red-600'
                          : 'border-[#E7E2D8] bg-[#FBF9F5] focus:border-[#B89552] focus:bg-white'
                      }`}
                    />
                    {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-semibold text-[#141413]"
                  >
                    {t(UI_TRANSLATIONS.contact.fieldSubject)}{' '}
                    <span className="text-[#B89552]">*</span>
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={form.subject}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, subject: e.target.value }));
                      if (errors.subject) setErrors((prev) => ({ ...prev, subject: undefined }));
                    }}
                    placeholder={t(UI_TRANSLATIONS.contact.placeholderSubject)}
                    aria-invalid={Boolean(errors.subject)}
                    className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#141413] placeholder:text-[#57534E]/55 transition-colors focus:outline-none ${
                      errors.subject
                        ? 'border-red-400 bg-red-50/40 focus:border-red-600'
                        : 'border-[#E7E2D8] bg-[#FBF9F5] focus:border-[#B89552] focus:bg-white'
                    }`}
                  />
                  {errors.subject && (
                    <p className="mt-1 text-xs text-red-600">{errors.subject}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold text-[#141413]"
                  >
                    {t(UI_TRANSLATIONS.contact.fieldMessage)}{' '}
                    <span className="text-[#B89552]">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={form.message}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, message: e.target.value }));
                      if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                    }}
                    placeholder={t(UI_TRANSLATIONS.contact.placeholderMessage)}
                    aria-invalid={Boolean(errors.message)}
                    className={`mt-1.5 w-full resize-y rounded-lg border px-3.5 py-2.5 text-sm text-[#141413] placeholder:text-[#57534E]/55 transition-colors focus:outline-none ${
                      errors.message
                        ? 'border-red-400 bg-red-50/40 focus:border-red-600'
                        : 'border-[#E7E2D8] bg-[#FBF9F5] focus:border-[#B89552] focus:bg-white'
                    }`}
                  />
                  {errors.message && (
                    <p className="mt-1 text-xs text-red-600">{errors.message}</p>
                  )}
                </div>

                {errors.submit && <p className="text-xs text-red-600">{errors.submit}</p>}

                <div className="flex items-center justify-between pt-1">
                  <p className="text-xs text-[#57534E]">
                    {t(UI_TRANSLATIONS.contact.requiredNote)}
                  </p>
                  <motion.button
                    type="submit"
                    disabled={isSubmitting}
                    whileHover={{ y: -1, boxShadow: '0 10px 22px -8px rgba(11, 31, 42, 0.4)' }}
                    whileTap={{ scale: 0.97 }}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0B1F2A] px-6 py-3 text-sm font-semibold text-[#FBF9F5] transition-colors hover:bg-[#133142] disabled:opacity-60"
                  >
                    <Send className="h-4 w-4 text-[#B89552]" />
                    {isSubmitting
                      ? t(UI_TRANSLATIONS.contact.submitSending)
                      : t(UI_TRANSLATIONS.contact.submitIdle)}
                  </motion.button>
                </div>
              </div>
            </form>
          </Reveal>
        </div>
      </section>

      {/* Success Toast Notification */}
      {createPortal(
        <AnimatePresence>
          {showToast && (
            <motion.div
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.26, ease: LUXURY_EASE }}
              className="fixed right-5 bottom-5 z-50 flex max-w-sm items-start gap-3 rounded-xl border border-[#B89552]/45 bg-white p-4 shadow-xl"
            >
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
              <div className="flex-1 text-sm">
                <p className="font-semibold text-[#0B1F2A]">
                  {t(UI_TRANSLATIONS.contact.toastTitle)}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#57534E]">
                  {t(UI_TRANSLATIONS.contact.toastBody)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowToast(false)}
                aria-label={t(UI_TRANSLATIONS.works.close)}
                className="rounded p-1 text-[#57534E] hover:bg-[#FBF9F5] hover:text-[#141413]"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
};
