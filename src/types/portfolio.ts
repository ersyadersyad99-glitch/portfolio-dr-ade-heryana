export type Language = 'id' | 'en';

export interface Localized<T = string> {
  id: T;
  en: T;
}

export type PublicationCategoryKey = 'all' | 'journal' | 'book' | 'module';

export type ContentStatus = 'draft' | 'published' | 'archived';

export type ActivityProgressStatus = 'ongoing' | 'pending' | 'finished';

export interface AcademicLink {
  label: string;
  handle: Localized<string>;
  url: string;
  type: 'scholar' | 'sinta' | 'orcid' | 'linkedin' | 'instagram' | 'facebook' | 'email';
}

export interface SocialLink {
  label: string;
  handle: string;
  url: string;
  platform: 'linkedin' | 'instagram' | 'facebook';
}

export interface PortraitSlide {
  src: string;
  alt: Localized<string>;
  objectPosition?: string;
}

export interface ProfileMeta {
  name: string;
  shortName: string;
  credentials: string;
  navSubtitle: Localized<string>;
  eyebrow: Localized<string>;
  tagline: Localized<string>;
  affiliation: Localized<string>;
  bio: Localized<string>;
  extendedBio: Localized<string>;
  location: Localized<string>;
  roleBadge: Localized<string>;
  email: string;
  officeHours: Localized<string>;
  portraitUrl: string;
  portraitAlt: Localized<string>;
  portraitSlides: PortraitSlide[];
  expertise: Localized<string[]>;
  academicLinks: AcademicLink[];
  socialLinks: SocialLink[];
}

export interface StatItem {
  value: string;
  label: Localized<string>;
  sublabel: Localized<string>;
}

export interface EducationItem {
  id: string;
  degree: Localized<string>;
  field: Localized<string>;
  institution: Localized<string>;
  period: string;
  dissertation?: Localized<string>;
  honors?: Localized<string>;
}

export interface ExperienceItem {
  id: string;
  role: Localized<string>;
  institution: Localized<string>;
  period: Localized<string>;
  type: Localized<string>;
  description: Localized<string>;
}

export interface CertificationItem {
  id: string;
  title: Localized<string>;
  issuer: Localized<string>;
  year: string;
  credentialCode?: string;
}

export interface AwardItem {
  id: string;
  year: string;
  title: Localized<string>;
  institution: Localized<string>;
  description: Localized<string>;
}

export interface PublicationItem {
  id: string;
  title: Localized<string>;
  categoryKey: Exclude<PublicationCategoryKey, 'all'>;
  year: number;
  publisher: Localized<string>;
  authors: string;
  doiOrIsbn: string;
  abstract: Localized<string>;
  keywords: Localized<string[]>;
  pages: Localized<string>;
  fileSize: string;
  pdfPath: string;
  pdfFilename: string;
  externalUrl?: string;
  mediaId?: string;
  status?: ContentStatus;
  updatedAt?: string;
  source?: 'curated' | 'crossref';
  citationCount?: number;
  featured?: boolean;
}

export interface OpinionArticle {
  id: string;
  title: Localized<string>;
  subtitle: Localized<string>;
  category: Localized<string>;
  date: Localized<string>;
  readingTime: Localized<string>;
  excerpt: Localized<string>;
  paragraphs: Localized<string[]>;
  keyTakeaways: Localized<string[]>;
  status?: ContentStatus;
  updatedAt?: string;
}

export interface OngoingActivity {
  id: string;
  title: Localized<string>;
  category: Localized<string>;
  period: Localized<string>;
  partner: Localized<string>;
  description: Localized<string>;
  statusNote: Localized<string>;
  photoUrl?: string;
  mediaId?: string;
  status?: ContentStatus;
  progressStatus?: ActivityProgressStatus;
  updatedAt?: string;
  featured?: boolean;
}

export interface AnalyticsOverview {
  source: 'd1' | 'demo';
  days: number;
  summary: {
    totalViews: number;
    viewsLast7Days: number;
    totalDownloads: number;
    avgDailyViews: number;
  };
  dailyTrend: { day: string; views: number; downloads: number }[];
  topPages: { path: string; views: number }[];
  devices: { device: string; count: number }[];
  topDownloads: { title: string; downloads: number }[];
}
