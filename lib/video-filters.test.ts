import { describe, expect, it } from "vitest";
import { filterVideos, type FilterableVideo } from "./video-filters";

const videos: FilterableVideo[] = [
  { kind: "youtube_video", title: "Algebra basics", channelName: "Study Hub", duration: "8m 30s", views: 400, publishedAt: "2026-08-01T00:00:00Z", trusted: false, rankScore: 0.8 },
  { kind: "youtube_video", title: "Algebra worked examples", channelName: "CBSE Academy", duration: "15m 0s", views: 1200, publishedAt: "2026-10-01T00:00:00Z", trusted: true, rankScore: 0.6 },
  { kind: "youtube_video", title: "Algebra full lesson", channelName: "Study Hub", duration: "1h 5m", views: 2400, publishedAt: "2026-09-01T00:00:00Z", trusted: false, rankScore: 0.7 },
  { kind: "youtube_playlist", title: "Algebra playlist", channelName: "CBSE Academy", publishedAt: "2026-11-01T00:00:00Z", trusted: true, rankScore: 0.9 },
];

const defaults = { query: "", kind: "all" as const, duration: "any" as const, sort: "relevance" as const };

describe("YouTube video filters", () => {
  it("filters by video or playlist type", () => {
    expect(filterVideos(videos, { ...defaults, kind: "youtube_video" })).toHaveLength(3);
    expect(filterVideos(videos, { ...defaults, kind: "youtube_playlist" })[0]?.title).toBe("Algebra playlist");
  });

  it("filters video duration into under 10, 10–20 and over 20 minute bands", () => {
    expect(filterVideos(videos, { ...defaults, duration: "under-10" }).map(video => video.title)).toEqual(["Algebra basics"]);
    expect(filterVideos(videos, { ...defaults, duration: "10-20" }).map(video => video.title)).toEqual(["Algebra worked examples"]);
    expect(filterVideos(videos, { ...defaults, duration: "over-20" }).map(video => video.title)).toEqual(["Algebra full lesson"]);
  });

  it("combines text search with filters and sorts by views, date, relevance or trust", () => {
    expect(filterVideos(videos, { ...defaults, query: "ACADEMY", kind: "youtube_video" }).map(video => video.title)).toEqual(["Algebra worked examples"]);
    expect(filterVideos(videos, { ...defaults, sort: "views" })[0]?.title).toBe("Algebra full lesson");
    expect(filterVideos(videos, { ...defaults, sort: "newest" })[0]?.title).toBe("Algebra playlist");
    expect(filterVideos(videos, { ...defaults, sort: "trusted" })[0]?.title).toBe("Algebra playlist");
    expect(filterVideos(videos, defaults)[0]?.title).toBe("Algebra playlist");
  });
});
