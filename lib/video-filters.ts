export interface FilterableVideo {
  kind: "youtube_video" | "youtube_playlist";
  title: string;
  channelName: string;
  duration?: string;
  views?: number;
  publishedAt?: string;
  trusted: boolean;
  rankScore: number;
}

export type VideoKindFilter = "all" | "youtube_video" | "youtube_playlist";
export type VideoDurationFilter = "any" | "under-10" | "10-20" | "over-20";
export type VideoSortOrder = "relevance" | "views" | "newest" | "trusted";

export interface VideoFilters {
  query: string;
  kind: VideoKindFilter;
  duration: VideoDurationFilter;
  sort: VideoSortOrder;
}

function durationSeconds(value?: string): number | undefined {
  if (!value) return undefined;
  const hours = Number(/(\d+)h/i.exec(value)?.[1] ?? 0);
  const minutes = Number(/(\d+)m/i.exec(value)?.[1] ?? 0);
  const seconds = Number(/(\d+)s/i.exec(value)?.[1] ?? 0);
  if (!hours && !minutes && !seconds) return undefined;
  return hours * 3600 + minutes * 60 + seconds;
}

function matchesDuration(video: FilterableVideo, range: VideoDurationFilter): boolean {
  if (range === "any") return true;
  const seconds = durationSeconds(video.duration);
  if (seconds === undefined || video.kind !== "youtube_video") return false;
  if (range === "under-10") return seconds < 600;
  if (range === "10-20") return seconds >= 600 && seconds <= 1200;
  return seconds > 1200;
}

export function filterVideos<T extends FilterableVideo>(videos: T[], filters: VideoFilters): T[] {
  const query = filters.query.trim().toLowerCase();
  const filtered = videos.filter(video => {
    if (filters.kind !== "all" && video.kind !== filters.kind) return false;
    if (!matchesDuration(video, filters.duration)) return false;
    return !query || `${video.title} ${video.channelName}`.toLowerCase().includes(query);
  });

  return filtered.sort((a, b) => {
    if (filters.sort === "views") return (b.views ?? 0) - (a.views ?? 0);
    if (filters.sort === "newest") return Date.parse(b.publishedAt ?? "") - Date.parse(a.publishedAt ?? "");
    if (filters.sort === "trusted") return Number(b.trusted) - Number(a.trusted) || b.rankScore - a.rankScore;
    return b.rankScore - a.rankScore;
  });
}
