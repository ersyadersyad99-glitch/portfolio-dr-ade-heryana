import { ApiError } from './cmsApi';
import {
  AwardItem,
  CertificationItem,
  EducationItem,
  ExperienceItem,
} from '../types/portfolio';
import {
  AWARD_LIST,
  CERTIFICATION_LIST,
  EDUCATION_LIST,
  EXPERIENCE_LIST,
} from '../data/profile';

export interface ProfileDataPayload {
  education: EducationItem[];
  experience: ExperienceItem[];
  certifications: CertificationItem[];
  awards: AwardItem[];
}

export const DEFAULT_PROFILE_DATA: ProfileDataPayload = {
  education: EDUCATION_LIST,
  experience: EXPERIENCE_LIST,
  certifications: CERTIFICATION_LIST,
  awards: AWARD_LIST,
};

export async function fetchPublicProfile(): Promise<ProfileDataPayload> {
  try {
    const res = await fetch('/api/profile', {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });
    if (!res.ok) return DEFAULT_PROFILE_DATA;
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return DEFAULT_PROFILE_DATA;
    const json = (await res.json()) as { data?: ProfileDataPayload | null };
    if (!json.data) return DEFAULT_PROFILE_DATA;
    return {
      education: Array.isArray(json.data.education) ? json.data.education : EDUCATION_LIST,
      experience: Array.isArray(json.data.experience) ? json.data.experience : EXPERIENCE_LIST,
      certifications: Array.isArray(json.data.certifications)
        ? json.data.certifications
        : CERTIFICATION_LIST,
      awards: Array.isArray(json.data.awards) ? json.data.awards : AWARD_LIST,
    };
  } catch {
    return DEFAULT_PROFILE_DATA;
  }
}

export async function fetchAdminProfile(): Promise<ProfileDataPayload> {
  const res = await fetch('/api/admin/profile', {
    credentials: 'same-origin',
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  });
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new ApiError(res.status || 503, 'API profil admin tidak tersedia.');
  }
  const json = (await res.json()) as { data?: ProfileDataPayload | null; error?: string };
  if (!res.ok) {
    throw new ApiError(
      res.status,
      res.status === 401
        ? 'Sesi admin berakhir (401). Silakan login ulang.'
        : json.error || 'Gagal memuat data Profil & Prestasi.'
    );
  }
  if (!json.data) return DEFAULT_PROFILE_DATA;
  return {
    education: Array.isArray(json.data.education) ? json.data.education : EDUCATION_LIST,
    experience: Array.isArray(json.data.experience) ? json.data.experience : EXPERIENCE_LIST,
    certifications: Array.isArray(json.data.certifications)
      ? json.data.certifications
      : CERTIFICATION_LIST,
    awards: Array.isArray(json.data.awards) ? json.data.awards : AWARD_LIST,
  };
}

export async function updateAdminProfile(payload: ProfileDataPayload): Promise<{ ok: true }> {
  const res = await fetch('/api/admin/profile', {
    method: 'PUT',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? ((await res.json()) as { ok?: boolean; error?: string })
    : {};
  if (!res.ok) {
    if (res.status === 401) {
      throw new ApiError(401, 'Sesi admin berakhir (401). Silakan login ulang.');
    }
    throw new ApiError(res.status, data.error || `Gagal menyimpan Profil & Prestasi (HTTP ${res.status}).`);
  }
  return { ok: true };
}
