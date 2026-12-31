const trustedChannelTerms = [
  "physics wallah", "physicswallah", "unacademy", "allen", "vedantu", "doubtnut", "khan academy",
  "nptel", "study iq", "drishti ias", "adda247", "code with harry", "apna college", "freecodecamp",
  "gate smashers", "cbse",
];

export interface VideoSearchInput { exam: string; subject: string; topic: string }
export interface VideoResult {
  id: string; kind: "youtube_video" | "youtube_playlist"; title: string; url: string;
  channelName: string; views?: number; duration?: string; publishedAt?: string; trusted: boolean; rankScore: number;
}

function trustedMatch(channelName: string): boolean {
  const normalized = channelName.toLowerCase();
  return trustedChannelTerms.some(term => normalized.includes(term));
}

function humanDuration(value?: string): string | undefined {
  if (!value) return undefined;
  const match = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(value);
  if (!match) return undefined;
  const hours = Number(match[1] ?? 0); const minutes = Number(match[2] ?? 0); const seconds = Number(match[3] ?? 0);
  return hours ? `${hours}h ${minutes}m` : minutes ? `${minutes}m ${seconds}s` : `${seconds}s`;
}

async function fetchGoogle<T>(endpoint: string, params: URLSearchParams, key: string): Promise<T> {
  params.set("key", key);
  const response = await fetch(`https://www.googleapis.com/youtube/v3/${endpoint}?${params}`, { cache: "no-store", signal: AbortSignal.timeout(12_000) });
  const payload = await response.json() as { error?: { message?: string }; items?: unknown[] };
  if (!response.ok || payload.error) {
    if (response.status === 403 || response.status === 429) throw new Error("YouTube API quota or access is unavailable; open the search handoff below instead.");
    throw new Error("YouTube search is temporarily unavailable; please try again.");
  }
  return payload as T;
}

export async function searchYouTube(input: VideoSearchInput): Promise<{ configured: boolean; query: string; searchUrl: string; videos: VideoResult[] }> {
  const query = `${input.exam} ${input.subject} ${input.topic} explained study`;
  const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
  const apiKey = process.env.YOUTUBE_API_KEY?.trim();
  if (!apiKey) return { configured: false, query, searchUrl, videos: [] };

  const videoQuery = new URLSearchParams({ part: "snippet", type: "video", order: "relevance", maxResults: "12", q: query });
  const videoSearch = await fetchGoogle<{ items?: Array<{ id: { videoId?: string }; snippet: { title: string; channelTitle: string; publishedAt: string } }> }>("search", videoQuery, apiKey);
  const rawVideos = videoSearch.items ?? [];
  const ids = rawVideos.map(item => item.id.videoId).filter((id): id is string => Boolean(id));
  const stats = ids.length ? await fetchGoogle<{ items?: Array<{ id: string; statistics?: { viewCount?: string }; contentDetails?: { duration?: string } }> }>(
    "videos", new URLSearchParams({ part: "statistics,contentDetails", id: ids.join(",") }), apiKey,
  ) : { items: [] };
  const statsById = new Map((stats.items ?? []).map(item => [item.id, item]));
  const videoResults: VideoResult[] = rawVideos.flatMap((item, index) => {
    const id = item.id.videoId;
    if (!id) return [];
    const detail = statsById.get(id);
    const views = Number(detail?.statistics?.viewCount ?? 0);
    const trusted = trustedMatch(item.snippet.channelTitle);
    const relevance = 1 - index / Math.max(rawVideos.length, 1);
    const popularity = Math.min(1, Math.log10(views + 1) / 8);
    return [{ id, kind: "youtube_video", title: item.snippet.title, url: `https://www.youtube.com/watch?v=${id}`, channelName: item.snippet.channelTitle, views, duration: humanDuration(detail?.contentDetails?.duration), publishedAt: item.snippet.publishedAt, trusted, rankScore: Math.round((relevance * 0.62 + popularity * 0.18 + (trusted ? 0.2 : 0)) * 1000) / 1000 }];
  });

  const playlistQuery = new URLSearchParams({ part: "snippet", type: "playlist", order: "relevance", maxResults: "5", q: query });
  const playlistSearch = await fetchGoogle<{ items?: Array<{ id: { playlistId?: string }; snippet: { title: string; channelTitle: string; publishedAt: string } }> }>("search", playlistQuery, apiKey);
  const playlistResults: VideoResult[] = (playlistSearch.items ?? []).flatMap((item, index) => {
    const id = item.id.playlistId;
    if (!id) return [];
    const trusted = trustedMatch(item.snippet.channelTitle);
    const relevance = 1 - index / Math.max(playlistSearch.items?.length ?? 1, 1);
    return [{ id, kind: "youtube_playlist", title: item.snippet.title, url: `https://www.youtube.com/playlist?list=${id}`, channelName: item.snippet.channelTitle, publishedAt: item.snippet.publishedAt, trusted, rankScore: Math.round((relevance * 0.8 + (trusted ? 0.2 : 0)) * 1000) / 1000 }];
  });
  return { configured: true, query, searchUrl, videos: [...videoResults, ...playlistResults].sort((a, b) => Number(b.trusted) - Number(a.trusted) || b.rankScore - a.rankScore) };
}
