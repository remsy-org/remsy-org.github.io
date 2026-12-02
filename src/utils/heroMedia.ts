import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';
import { defaultLocale, locales, type Locale } from '../i18n';
import { getContent } from '../i18n/content';

// The curated media set, in filename order:
//   src/assets/hero/     shown in the homepage hero slideshow and on the /gallery page
//   src/assets/gallery/  shown on the /gallery page only (never in the hero)
// Either folder's photos can also be used on research topic pages (photos: in research.md).
// Captions and crop focus come from src/content/photos.md (keyed by filename);
// translated captions come from photos.<locale>.md, falling back to English.
//
// Videos (.mp4/.webm) are used as-is, so they should be short, silent and compressed.
// An image with the same name as a video (e.g. clip.mp4 + clip.jpg) is used as that
// video's still frame instead of appearing on its own; without one, the video's
// first frame is used.

const imageFiles = import.meta.glob<{ default: ImageMetadata }>(
  [
    '../assets/hero/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP}',
    '../assets/gallery/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP}',
  ],
  { eager: true }
);

const videoFiles = import.meta.glob<string>(
  ['../assets/hero/*.{mp4,webm,MP4,WEBM}', '../assets/gallery/*.{mp4,webm,MP4,WEBM}'],
  { eager: true, query: '?url', import: 'default' }
);

// Only listed so they can be pointed out: GIFs should be converted to MP4.
const unsupportedFiles = import.meta.glob(
  ['../assets/hero/*.{gif,GIF,mov,MOV}', '../assets/gallery/*.{gif,GIF,mov,MOV}'],
  { query: '?url', import: 'default' }
);

/** "hero" or "gallery": the folder a media file is in. */
const folderOf = (path: string) => (path.includes('/assets/gallery/') ? 'gallery' : 'hero');

interface PhotosFrontmatter {
  links?: Record<string, string>;
  captions?: Record<string, string>;
  focus?: Record<string, string>;
}

interface CuratedBase {
  fileName: string;
  caption: string;
  /** Where the caption links to, if anywhere (links: in photos.md). */
  captionLink?: string;
  focus: string;
  /** In src/assets/hero/, so it also plays in the hero slideshow. */
  inHero: boolean;
}

export type CuratedItem =
  | (CuratedBase & { type: 'image'; image: ImageMetadata })
  | (CuratedBase & { type: 'video'; videoSrc: string; poster?: ImageMetadata });

const fileNameOf = (path: string) => path.split('/').pop() ?? '';
const baseNameOf = (fileName: string) => fileName.replace(/\.[^.]+$/, '');

const warned = new Set<string>();
function warnOnce(message: string) {
  if (warned.has(message)) return;
  warned.add(message);
  console.warn(message);
}

// Captions and focus are matched by filename, so a renamed file silently loses them.
// Point out entries in photos.md that no longer match any file (usually a rename or typo).
function warnAboutUnmatchedKeys(contentFile: string, settings: Record<string, Record<string, string>>) {
  const fileNames = new Set(
    [...Object.keys(imageFiles), ...Object.keys(videoFiles)].map(fileNameOf)
  );
  for (const [setting, entries] of Object.entries(settings)) {
    for (const key of Object.keys(entries)) {
      if (!fileNames.has(key)) {
        warnOnce(`⚠ ${contentFile}: ${setting} for "${key}" doesn't match any file in src/assets/hero/ or src/assets/gallery/`);
      }
    }
  }
}

const translatedCaptions = import.meta.glob<{ frontmatter: PhotosFrontmatter }>(
  '../content/photos.*.md',
  { eager: true }
);

function warnAboutTranslations() {
  for (const [path, file] of Object.entries(translatedCaptions)) {
    const locale = fileNameOf(path).split('.')[1];
    if (!(locale in locales)) continue;
    warnAboutUnmatchedKeys(fileNameOf(path), { caption: file.frontmatter.captions ?? {} });
  }
}

function warnAboutUnsupportedFiles() {
  for (const path of Object.keys(unsupportedFiles)) {
    warnOnce(`⚠ src/assets/${folderOf(path)}/${fileNameOf(path)} is skipped: convert it to .mp4 to include it`);
  }
}

export async function getCuratedItems(locale: Locale = defaultLocale): Promise<CuratedItem[]> {
  const english = getContent<PhotosFrontmatter>('photos');
  const { focus = {}, links = {} } = english;
  const { captions = {} } = getContent<PhotosFrontmatter>('photos', locale);

  warnAboutUnmatchedKeys('photos.md', { caption: english.captions ?? {}, link: links, focus });
  warnAboutTranslations();
  warnAboutUnsupportedFiles();

  // A still frame belongs to the video with the same name in the same folder.
  const videoKey = (path: string) => `${folderOf(path)}/${baseNameOf(fileNameOf(path))}`;
  const videoKeys = new Set(Object.keys(videoFiles).map(videoKey));
  const posters = new Map<string, ImageMetadata>();
  const items: CuratedItem[] = [];

  for (const [path, mod] of Object.entries(imageFiles)) {
    const fileName = fileNameOf(path);
    if (videoKeys.has(videoKey(path))) {
      posters.set(videoKey(path), mod.default);
      continue;
    }
    items.push({
      type: 'image',
      fileName,
      image: mod.default,
      caption: captions[fileName] ?? '',
      captionLink: links[fileName],
      focus: focus[fileName] ?? 'center',
      inHero: folderOf(path) === 'hero',
    });
  }

  for (const [path, url] of Object.entries(videoFiles)) {
    const fileName = fileNameOf(path);
    items.push({
      type: 'video',
      fileName,
      videoSrc: url,
      poster: posters.get(videoKey(path)),
      caption: captions[fileName] ?? '',
      captionLink: links[fileName],
      focus: focus[fileName] ?? 'center',
      inHero: folderOf(path) === 'hero',
    });
  }

  // Captions are keyed by file name, so the same name in both folders would share one.
  const seen = new Set<string>();
  for (const item of items) {
    if (seen.has(item.fileName)) warnOnce(`⚠ ${item.fileName} is in both src/assets/hero/ and src/assets/gallery/: rename one`);
    seen.add(item.fileName);
  }

  return items.sort((a, b) => a.fileName.localeCompare(b.fileName));
}

const altFor = (item: CuratedItem) =>
  item.caption || baseNameOf(item.fileName).replace(/^\d+-/, '').replace(/[-_]+/g, ' ');

export type HeroSlide =
  | { type: 'image'; src: string; srcset: string; caption: string; captionLink?: string; focus: string }
  | { type: 'video'; src: string; poster?: string; caption: string; captionLink?: string; focus: string };

/** Full-screen background versions for the hero slideshow (src/assets/hero/ only). */
export async function getHeroSlides(locale: Locale = defaultLocale): Promise<HeroSlide[]> {
  const items = (await getCuratedItems(locale)).filter((item) => item.inHero);
  return Promise.all(
    items.map(async (item): Promise<HeroSlide> => {
      const { caption, captionLink, focus } = item;
      if (item.type === 'video') {
        const poster = item.poster
          ? (await getImage({ src: item.poster, width: 1600, format: 'webp' })).src
          : undefined;
        return { type: 'video', src: item.videoSrc, poster, caption, captionLink, focus };
      }
      const optimized = await getImage({
        src: item.image,
        widths: [960, 1600, 2400],
        sizes: '100vw',
        format: 'webp',
      });
      return {
        type: 'image',
        src: optimized.src,
        srcset: optimized.srcSet.attribute,
        caption,
        captionLink,
        focus,
      };
    })
  );
}

export type GalleryItem =
  | {
      type: 'image';
      thumbSrc: string;
      thumbSrcset: string;
      fullSrc: string;
      fullSrcset: string;
      width: number;
      height: number;
      caption: string;
      captionLink?: string;
      alt: string;
    }
  | {
      type: 'video';
      videoSrc: string;
      poster?: string;
      width?: number;
      height?: number;
      caption: string;
      captionLink?: string;
      alt: string;
    };

/** Thumbnail and full-size versions of one photo or video, for the gallery viewer. */
async function toGalleryItem(item: CuratedItem): Promise<GalleryItem> {
  const { caption, captionLink } = item;
  const alt = altFor(item);
  if (item.type === 'video') {
    const poster = item.poster
      ? (await getImage({ src: item.poster, width: 1200, format: 'webp' })).src
      : undefined;
    return {
      type: 'video',
      videoSrc: item.videoSrc,
      poster,
      width: item.poster?.width,
      height: item.poster?.height,
      caption,
      captionLink,
      alt,
    };
  }
  const [thumb, full] = await Promise.all([
    getImage({ src: item.image, widths: [480, 800, 1200], format: 'webp' }),
    getImage({ src: item.image, widths: [1600, 2400], format: 'webp' }),
  ]);
  return {
    type: 'image',
    thumbSrc: thumb.src,
    thumbSrcset: thumb.srcSet.attribute,
    fullSrc: full.src,
    fullSrcset: full.srcSet.attribute,
    // Already the displayed (EXIF-rotated) dimensions.
    width: item.image.width,
    height: item.image.height,
    caption,
    captionLink,
    alt,
  };
}

/** Thumbnail and full-size versions for the gallery page (both folders). */
export async function getGalleryItems(locale: Locale = defaultLocale): Promise<GalleryItem[]> {
  return Promise.all((await getCuratedItems(locale)).map(toGalleryItem));
}

/**
 * The photos and videos with these file names, in this order (for research topic pages).
 * A video's still frame (clip.jpg next to clip.mp4) stands for the video.
 * `onMissing` is called with each name that matches no file.
 */
export async function getGalleryItemsNamed(
  names: string[],
  locale: Locale = defaultLocale,
  onMissing: (name: string) => void = () => {}
): Promise<GalleryItem[]> {
  const items = await getCuratedItems(locale);
  const found = names.flatMap((name) => {
    const item =
      items.find((candidate) => candidate.fileName === name) ??
      items.find((candidate) => candidate.type === 'video' && baseNameOf(candidate.fileName) === baseNameOf(name));
    if (!item) onMissing(name);
    return item ? [item] : [];
  });
  return Promise.all(found.map(toGalleryItem));
}
