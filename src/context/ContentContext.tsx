import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ONGOING_ACTIVITIES } from '../data/activities';
import { OPINIONS_LIST } from '../data/opinions';
import { PUBLICATIONS_LIST } from '../data/publications';
import {
  apiDeleteItem,
  apiSaveItem,
  fetchLiveContent,
  getLocalCmsOverrides,
  saveLocalCmsOverrides,
} from '../services/cmsApi';
import { OngoingActivity, OpinionArticle, PublicationItem } from '../types/portfolio';

interface ContentContextValue {
  publications: PublicationItem[];
  opinions: OpinionArticle[];
  activities: OngoingActivity[];
  cmsSource: 'd1' | 'static';
  isRefreshing: boolean;
  refreshContent: () => Promise<void>;
  upsertPublication: (item: PublicationItem) => Promise<'d1' | 'local'>;
  removePublication: (id: string) => Promise<void>;
  upsertOpinion: (item: OpinionArticle) => Promise<'d1' | 'local'>;
  removeOpinion: (id: string) => Promise<void>;
  upsertActivity: (item: OngoingActivity) => Promise<'d1' | 'local'>;
  removeActivity: (id: string) => Promise<void>;
}

const ContentContext = createContext<ContentContextValue | undefined>(undefined);

function mergeById<T extends { id: string }>(remote: T[], fallback: T[]): T[] {
  if (remote.length === 0) return fallback;
  const remoteIds = new Set(remote.map((r) => r.id));
  return [...remote, ...fallback.filter((f) => !remoteIds.has(f.id))];
}

export const ContentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [publications, setPublications] = useState<PublicationItem[]>(() => {
    const local = getLocalCmsOverrides();
    return mergeById(local.publications, PUBLICATIONS_LIST);
  });
  const [opinions, setOpinions] = useState<OpinionArticle[]>(() => {
    const local = getLocalCmsOverrides();
    return mergeById(local.opinions, OPINIONS_LIST);
  });
  const [activities, setActivities] = useState<OngoingActivity[]>(() => {
    const local = getLocalCmsOverrides();
    return mergeById(local.activities, ONGOING_ACTIVITIES);
  });
  const [cmsSource, setCmsSource] = useState<'d1' | 'static'>('static');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const refreshContent = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const live = await fetchLiveContent();
      if (live && live.source === 'd1') {
        setCmsSource('d1');
        setPublications(mergeById(live.publications, PUBLICATIONS_LIST));
        setOpinions(mergeById(live.opinions, OPINIONS_LIST));
        setActivities(mergeById(live.activities, ONGOING_ACTIVITIES));
      }
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void refreshContent();
  }, [refreshContent]);

  const persistLocal = useCallback(
    (nextPubs: PublicationItem[], nextOps: OpinionArticle[], nextActs: OngoingActivity[]) => {
      saveLocalCmsOverrides({
        publications: nextPubs,
        opinions: nextOps,
        activities: nextActs,
      });
    },
    []
  );

  const upsertPublication = useCallback(
    async (item: PublicationItem): Promise<'d1' | 'local'> => {
      const savedRemote = await apiSaveItem('publications', item);
      setPublications((prev) => {
        const next = [item, ...prev.filter((p) => p.id !== item.id)];
        persistLocal(next, opinions, activities);
        return next;
      });
      return savedRemote ? 'd1' : 'local';
    },
    [opinions, activities, persistLocal]
  );

  const removePublication = useCallback(
    async (id: string) => {
      await apiDeleteItem('publications', id);
      setPublications((prev) => {
        const next = prev.filter((p) => p.id !== id);
        persistLocal(next, opinions, activities);
        return next;
      });
    },
    [opinions, activities, persistLocal]
  );

  const upsertOpinion = useCallback(
    async (item: OpinionArticle): Promise<'d1' | 'local'> => {
      const savedRemote = await apiSaveItem('opinions', item);
      setOpinions((prev) => {
        const next = [item, ...prev.filter((o) => o.id !== item.id)];
        persistLocal(publications, next, activities);
        return next;
      });
      return savedRemote ? 'd1' : 'local';
    },
    [publications, activities, persistLocal]
  );

  const removeOpinion = useCallback(
    async (id: string) => {
      await apiDeleteItem('opinions', id);
      setOpinions((prev) => {
        const next = prev.filter((o) => o.id !== id);
        persistLocal(publications, next, activities);
        return next;
      });
    },
    [publications, activities, persistLocal]
  );

  const upsertActivity = useCallback(
    async (item: OngoingActivity): Promise<'d1' | 'local'> => {
      const savedRemote = await apiSaveItem('activities', item);
      setActivities((prev) => {
        const next = [item, ...prev.filter((a) => a.id !== item.id)];
        persistLocal(publications, opinions, next);
        return next;
      });
      return savedRemote ? 'd1' : 'local';
    },
    [publications, opinions, persistLocal]
  );

  const removeActivity = useCallback(
    async (id: string) => {
      await apiDeleteItem('activities', id);
      setActivities((prev) => {
        const next = prev.filter((a) => a.id !== id);
        persistLocal(publications, opinions, next);
        return next;
      });
    },
    [publications, opinions, persistLocal]
  );

  const value = useMemo<ContentContextValue>(
    () => ({
      publications,
      opinions,
      activities,
      cmsSource,
      isRefreshing,
      refreshContent,
      upsertPublication,
      removePublication,
      upsertOpinion,
      removeOpinion,
      upsertActivity,
      removeActivity,
    }),
    [
      publications,
      opinions,
      activities,
      cmsSource,
      isRefreshing,
      refreshContent,
      upsertPublication,
      removePublication,
      upsertOpinion,
      removeOpinion,
      upsertActivity,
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
