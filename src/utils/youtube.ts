// YouTube videos on research topic pages (`videos:` in src/content/research.md).

/** A video as written in research.md: a link, or a link with a caption. */
export type VideoEntry = string | { url: string; caption?: string };

/**
 * The video id from any common YouTube link: youtu.be/<id>, youtube.com/watch?v=<id>,
 * youtube.com/shorts/<id>, youtube.com/embed/<id> (with or without www., m. or extra
 * parameters). Undefined when the link isn't a YouTube video.
 */
export function youtubeId(link: string): string | undefined {
  let url: URL;
  try {
    url = new URL(link.trim());
  } catch {
    return undefined;
  }
  const host = url.hostname.replace(/^(www|m)\./, '');
  let id: string | null | undefined;
  if (host === 'youtu.be') id = url.pathname.split('/')[1];
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    id = url.pathname === '/watch' ? url.searchParams.get('v') : url.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1];
  }
  return id && /^[\w-]{11}$/.test(id) ? id : undefined;
}

/** Embeddable videos, in order; `onInvalid` is called with each link that isn't a YouTube video. */
export function youtubeVideos(entries: VideoEntry[] = [], onInvalid: (link: string) => void = () => {}) {
  return entries.flatMap((entry) => {
    const { url, caption = '' } = typeof entry === 'string' ? { url: entry } : entry;
    const id = youtubeId(String(url ?? ''));
    if (!id) {
      onInvalid(String(url));
      return [];
    }
    // The privacy-enhanced domain: YouTube sets no cookies until the video is played.
    return [{ id, caption, embedUrl: `https://www.youtube-nocookie.com/embed/${id}?rel=0` }];
  });
}
