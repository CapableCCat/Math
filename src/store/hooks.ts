import { useMemo } from 'react';
import { useApp } from './index';
import { computeMastery, type NodeMastery } from '../engine/mastery';
import { getTrack } from '../data/tracks';
import { buildDailyPlan, trackStatus, type DailyPlan, type TrackStatus } from '../engine/recommend';

export function usePersist() {
  return useApp((s) => s.data);
}

export function useMastery(): Map<string, NodeMastery> {
  const data = useApp((s) => s.data);
  const { attempts, reviews, selfAssess, settings } = data;
  return useMemo(
    () => computeMastery({ attempts, reviews, selfAssess, settings }),
    [attempts, reviews, selfAssess, settings],
  );
}

export function useTrack() {
  const trackId = useApp((s) => s.data.settings.track);
  return useMemo(() => getTrack(trackId), [trackId]);
}

export function usePlan(): DailyPlan {
  const mastery = useMastery();
  const track = useTrack();
  return useMemo(() => buildDailyPlan(mastery, track), [mastery, track]);
}

export function useTrackStatus(): TrackStatus {
  const mastery = useMastery();
  const track = useTrack();
  return useMemo(() => trackStatus(track, mastery), [mastery, track]);
}
