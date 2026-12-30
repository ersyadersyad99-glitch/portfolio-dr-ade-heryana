import React from 'react';
import { CheckCircle2, Clock } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { ActivityProgressStatus } from '../types/portfolio';

interface ActivityProgressBadgeProps {
  status?: ActivityProgressStatus;
  variant?: 'pill' | 'inline';
}

export const ActivityProgressBadge: React.FC<ActivityProgressBadgeProps> = ({
  status = 'ongoing',
  variant = 'pill',
}) => {
  const { t } = useLanguage();

  if (status === 'finished') {
    const label = t({ id: 'Finished', en: 'Finished' });
    return (
      <span
        className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
          variant === 'pill'
            ? 'rounded-full border border-[#0B1F2A]/20 bg-[#0B1F2A]/5 px-2.5 py-0.5 text-[#0B1F2A]'
            : 'text-[#0B1F2A]'
        }`}
      >
        <CheckCircle2 className="h-3.5 w-3.5 text-[#B89552]" />
        {label}
      </span>
    );
  }

  if (status === 'pending') {
    const label = t({ id: 'Pending', en: 'Pending' });
    return (
      <span
        className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
          variant === 'pill'
            ? 'rounded-full border border-amber-200 bg-amber-50/90 px-2.5 py-0.5 text-amber-800'
            : 'text-amber-700'
        }`}
      >
        <Clock className="h-3.5 w-3.5 text-amber-600" />
        {label}
      </span>
    );
  }

  const label = t({ id: 'Ongoing', en: 'Ongoing' });
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
        variant === 'pill'
          ? 'rounded-full border border-emerald-200 bg-emerald-50/80 px-2.5 py-0.5 text-emerald-800'
          : 'font-medium text-emerald-800'
      }`}
    >
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#B89552] opacity-80" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-700" />
      </span>
      {label}
    </span>
  );
};
