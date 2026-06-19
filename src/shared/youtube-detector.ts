export function isYouTubeUrl(url: string): boolean {
  return url.includes("youtube.com");
}

export function isWatchLaterUrl(url: string): boolean {
  return url.includes("youtube.com/playlist") && url.includes("list=WL");
}
