import { describe, it, expect } from "vitest";
import { isYouTubeUrl, isWatchLaterUrl } from "../../src/shared/youtube-detector";

describe("isYouTubeUrl", () => {
  it("returns true for youtube.com URLs", () => {
    expect(isYouTubeUrl("https://www.youtube.com/watch?v=123")).toBe(true);
    expect(isYouTubeUrl("https://www.youtube.com/playlist?list=WL")).toBe(true);
  });

  it("returns false for non-youtube URLs", () => {
    expect(isYouTubeUrl("https://www.google.com")).toBe(false);
    expect(isYouTubeUrl("https://vimeo.com/video")).toBe(false);
  });
});

describe("isWatchLaterUrl", () => {
  it("returns true for Watch Later playlist URL", () => {
    expect(isWatchLaterUrl("https://www.youtube.com/playlist?list=WL")).toBe(true);
  });

  it("returns false for regular watch URL", () => {
    expect(isWatchLaterUrl("https://www.youtube.com/watch?v=123")).toBe(false);
  });

  it("returns false for other playlists", () => {
    expect(isWatchLaterUrl("https://www.youtube.com/playlist?list=PLabc123")).toBe(false);
  });
});
