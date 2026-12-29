import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ONGOING_ACTIVITIES } from '../data/activities';
import { OPINIONS_LIST } from '../data/opinions';
import { PUBLICATIONS_LIST } from '../data/publications';
import {
  apiCreateItem,
  apiDeleteItem,
  apiUpdateItem,
  fetchAdminContent,
  fetchPublicContent,
} from '../services/cmsApi';
import { OngoingActivity, OpinionArticle, PublicationItem } from '../types/portfolio';

interface ContentContextValue {
  publications: PublicationItem[];
  opinions: OpinionArticle[];
  activities: OngoingActivity[];
  adminPublications: PublicationItem[];
  adminOpinions: OpinionArticle[];
  adminActivities: OngoingActivity[];
  cmsSource: 'd1' | 'fallback';
  syncError: string | null;
  isRefreshing: boolean;
  refreshContent: () => Promise<void>;
  refreshAdminContent: () => Promise<void>;
  createPublication: (item: PublicationItem) => Promise<void>;
  updatePublication: (id: string, item: PublicationItem) => Promise<void>;
  removePublication: (id: string) => Promise<void>;
  createOpinion: (item: OpinionArticle) => Promise<void>;
  updateOpinion: (id: string, item: OpinionArticle) => Promise<void>;
  removeOpinion: (id: string) => Promise<void>;
  createActivity: (item: OngoingActivity) => Promise<void>;
  updateActivity: (id: string, item: OngoingActivity) => Promise<void>;
  removeActivity: (id: string) => Promise<void>;
}

const ContentContext = createContext<ContentContextValue | undefined>(undefined);

export const ContentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Authoritative public state: starts empty until D1 responds; falls back to static ONLY if API is unreachable (e.g., plain `vite dev`)
  const [publications, setPublications] = useState<PublicationItem[]>(PUBLICATIONS_LIST);
  const [opinions, setOpinions] = useState<OpinionArticle[]>(OPINIONS_LIST);
  const [activities, setActivities] = useState<OngoingActivity[]>(ONGOING_ACTIVITIES);

  // Admin state (includes draft, published, archived strictly from D1 — never merged with static arrays)
  const [adminPublications, setAdminPublications] = useState<PublicationItem[]>([]);
  const [adminOpinions, setAdminOpinions] = useState<OpinionArticle[]>([]);
  const [adminActivities, setAdminActivities] = useState<OngoingActivity[]>([]);

  const [cmsSource, setCmsSource] = useState<'d1' | 'fallback'>('fallback');
  const [syncError, setSyncError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const refreshContent = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const live = await fetchPublicContent();
      // D1 is the single source of truth: NEVER merge hardcoded static arrays back in
      setCmsSource('d1');
      setSyncError(null);
      setPublications(live.publications);
      setOpinions(live.opinions);
      setActivities(live.activities);
    } catch (err) {
      // Only fall back to static read-only arrays if Worker API is unreachable (e.g., offline / vite dev)
      setCmsSource('fallback');
      setSyncError(err instanceof Error ? err.message : 'Gagal menyelaraskan konten dari D1.');
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  const refreshAdminContent = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const adminData = await fetchAdminContent();
      setAdminPublications(adminData.publications);
      setAdminOpinions(adminData.opinions);
      setAdminActivities(adminData.activities);
      setCmsSource('d1');
      setSyncError(null);
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  // Initial sync + re-fetch when tab regains focus
  useEffect(() => {
    void refreshContent();
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void refreshContent();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [refreshContent]);

  const syncBothAfterMutation = useCallback(async () => {
    await Promise.all([refreshAdminContent(), refreshContent()]);
  }, [refreshAdminContent, refreshContent]);

  const createPublication = useCallback(
    async (item: PublicationItem) => {
      await apiCreateItem('publications', item);
      await syncBothAfterMutation();
    },
    [syncBothAfterMutation]
  );

  const updatePublication = useCallback(
    async (id: string, item: PublicationItem) => {
      await apiUpdateItem('publications', id, item);
      await syncBothAfterMutation();
    },
    [syncBothAfterMutation]
  );

  const removePublication = useCallback(
    async (id: string) => {
      await apiDeleteItem('publications', id);
      await syncBothAfterMutation();
    },
    [syncBothAfterMutation]
  );

  const createOpinion = useCallback(
    async (item: OpinionArticle) => {
      await apiCreateItem('opinions', item);
      await syncBothAfterMutation();
    },
    [syncBothAfterMutation]
  );

  const updateOpinion = useCallback(
    async (id: string, item: OpinionArticle) => {
      await apiUpdateItem('opinions', id, item);
      await syncBothAfterMutation();
    },
    [syncBothAfterMutation]
  );

  const removeOpinion = useCallback(
    async (id: string) => {
      await apiDeleteItem('opinions', id);
      await syncBothAfterMutation();
    },
    [syncBothAfterMutation]
  );

  const createActivity = useCallback(
    async (item: OngoingActivity) => {
      await apiCreateItem('activities', item);
      await syncBothAfterMutation();
    },
    [syncBothAfterMutation]
  );

  const updateActivity = useCallback(
    async (id: string, item: OngoingActivity) => {
      await apiUpdateItem('activities', id, item);
      await syncBothAfterMutation();
    },
    [syncBothAfterMutation]
  );

  const removeActivity = useCallback(
    async (id: string) => {
      await apiDeleteItem('activities', id);
      await syncBothAfterMutation();
    },
    [syncBothAfterMutation]
  );

  const value = useMemo<ContentContextValue>(
    () => ({
      publications,
      opinions,
      activities,
      adminPublications,
      adminOpinions,
      adminActivities,
      cmsSource,
      syncError,
      isRefreshing,
      refreshContent,
      refreshAdminContent,
      createPublication,
      updatePublication,
      removePublication,
      createOpinion,
      updateOpinion,
      removeOpinion,
      createActivity,
      updateActivity,
      removeActivity,
    }),
    [
      publications,
      opinions,
      activities,
      adminPublications,
      adminOpinions,
      adminActivities,
      cmsSource,
      syncError,
      isRefreshing,
      refreshContent,
      refreshAdminContent,
      createPublication,
      updatePublication,
      removePublication,
      createOpinion,
      updateOpinion,
      removeOpinion,
      createActivity,
      updateActivity,
      removeActivity,
    ]
  );

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
};

export function useContent(): ContentContextValue {
  const ctx = useContext(ContentContext);
  if (!ctx) throw new Error('useContent must be used within a ContentProvider');
  return ctx;
}
