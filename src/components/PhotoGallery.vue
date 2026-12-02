<template>
  <div>
    <!-- Photos keep their own shape and are never cropped.
         masonry: columns (the gallery page).
         row: one row sharing a height, each photo at its own proportions, so a wide map
              gets more of the row than a portrait photo (research topic pages). The row is
              at most ROW_HEIGHT tall, so a few photos stay small. On phones they stack. -->
    <div :class="layout === 'row' ? 'flex flex-col sm:flex-row gap-4' : 'columns-1 sm:columns-2 lg:columns-3 gap-6'">
      <figure
        v-for="(item, i) in items"
        :key="item.type === 'video' ? item.videoSrc : item.thumbSrc"
        :class="layout === 'row' ? 'w-full sm:[flex:var(--ratio)_1_0%] sm:max-w-[calc(var(--row-height)*var(--ratio))]' : 'mb-6 break-inside-avoid'"
        :style="layout === 'row' ? rowStyle(item) : undefined"
      >
        <button
          type="button"
          class="group relative block w-full overflow-hidden rounded-xl bg-blue-50 shadow-sm hover:shadow-lg transition-shadow focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          :aria-label="`${item.type === 'video' ? t.gallery.playVideo : t.gallery.openPhoto}: ${item.alt}`"
          @click="open(i, $event)"
        >
          <template v-if="item.type === 'video'">
            <!-- Still: the poster image if there is one, otherwise the video's first frame -->
            <img
              v-if="item.poster"
              :src="item.poster"
              :width="item.width"
              :height="item.height"
              alt=""
              loading="lazy"
              decoding="async"
              class="w-full h-auto transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <video
              v-else
              :src="item.videoSrc + '#t=0.001'"
              preload="metadata"
              muted
              playsinline
              tabindex="-1"
              class="w-full h-auto transition-transform duration-500 group-hover:scale-[1.03]"
            ></video>
            <span class="play-badge" aria-hidden="true">
              <svg class="w-7 h-7" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
            </span>
          </template>
          <img
            v-else
            :src="item.thumbSrc"
            :srcset="item.thumbSrcset"
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            :width="item.width"
            :height="item.height"
            :alt="item.alt"
            loading="lazy"
            decoding="async"
            class="w-full h-auto transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </button>
        <figcaption v-if="item.caption" class="mt-2 text-sm text-gray-600">
          <a v-if="item.captionLink" :href="item.captionLink" class="underline decoration-gray-300 underline-offset-2 hover:text-blue-600 hover:decoration-blue-400">{{ item.caption }}</a>
          <template v-else>{{ item.caption }}</template>
        </figcaption>
      </figure>
    </div>

    <!-- Lightbox -->
    <Transition name="lightbox">
      <div
        v-if="activeIndex !== null && active"
        class="fixed inset-0 z-[100] flex flex-col bg-slate-950/95"
        role="dialog"
        aria-modal="true"
        :aria-label="active.alt"
        @click.self="close"
      >
        <div class="flex items-center justify-between px-4 py-3 text-white/80 text-sm">
          <span dir="ltr">{{ activeIndex + 1 }} / {{ items.length }}</span>
          <button
            ref="closeButton"
            type="button"
            class="lightbox-btn"
            :aria-label="t.gallery.close"
            @click="close"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>

        <div class="relative flex-1 min-h-0 flex items-center justify-center px-4 md:px-20" @click.self="close">
          <video
            v-if="active.type === 'video'"
            :key="active.videoSrc"
            :src="active.videoSrc"
            :poster="active.poster"
            :aria-label="active.alt"
            controls
            autoplay
            muted
            loop
            playsinline
            class="max-w-full max-h-full rounded-md shadow-2xl"
          ></video>
          <img
            v-else
            :key="active.fullSrc"
            :src="active.fullSrc"
            :srcset="active.fullSrcset"
            sizes="100vw"
            :alt="active.alt"
            class="max-w-full max-h-full object-contain rounded-md shadow-2xl"
          />

          <template v-if="items.length > 1">
            <button
              type="button"
              class="lightbox-btn absolute start-2 md:start-6 top-1/2 -translate-y-1/2"
              :aria-label="t.gallery.previous"
              @click="step(-1)"
            >
              <svg class="w-7 h-7 rtl:-scale-x-100" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/></svg>
            </button>
            <button
              type="button"
              class="lightbox-btn absolute end-2 md:end-6 top-1/2 -translate-y-1/2"
              :aria-label="t.gallery.next"
              @click="step(1)"
            >
              <svg class="w-7 h-7 rtl:-scale-x-100" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
            </button>
          </template>
        </div>

        <p class="px-4 py-4 min-h-[3.5rem] text-center text-white/90">
          <a v-if="active.captionLink" :href="active.captionLink" class="underline decoration-white/40 underline-offset-2 hover:text-white hover:decoration-white">{{ active.caption }}</a>
          <template v-else>{{ active.caption }}</template>
        </p>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref } from 'vue';
import { defaultLocale, dirOf, getStrings, type Locale } from '../i18n';

type GalleryItem =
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

const props = withDefaults(
  defineProps<{ items: GalleryItem[]; locale?: Locale; layout?: 'masonry' | 'row' }>(),
  { locale: defaultLocale, layout: 'masonry' }
);

// Tallest a row gets: photos are scaled down to this height, never up past it, so a
// topic with one or two photos shows them no bigger than a full row of four.
const ROW_HEIGHT = '12.5rem';

function rowStyle(item: GalleryItem) {
  const ratio = item.width && item.height ? item.width / item.height : 16 / 9;
  return { '--ratio': String(ratio), '--row-height': ROW_HEIGHT };
}

const t = computed(() => getStrings(props.locale));

const rtl = computed(() => dirOf(props.locale) === 'rtl');

const activeIndex = ref<number | null>(null);
const closeButton = ref<HTMLButtonElement | null>(null);
let returnFocusTo: HTMLElement | null = null;

const active = computed(() =>
  activeIndex.value === null ? null : props.items[activeIndex.value]
);

async function open(index: number, event: MouseEvent) {
  returnFocusTo = event.currentTarget as HTMLElement;
  activeIndex.value = index;
  document.body.style.overflow = 'hidden';
  document.addEventListener('keydown', onKeydown);
  await nextTick();
  closeButton.value?.focus();
}

function close() {
  activeIndex.value = null;
  document.body.style.overflow = '';
  document.removeEventListener('keydown', onKeydown);
  returnFocusTo?.focus();
}

function step(delta: number) {
  if (activeIndex.value === null) return;
  const n = props.items.length;
  activeIndex.value = (activeIndex.value + delta + n) % n;
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') close();
  // The arrow keys follow the reading direction: in Hebrew, left is "next".
  else if (event.key === 'ArrowLeft') step(rtl.value ? 1 : -1);
  else if (event.key === 'ArrowRight') step(rtl.value ? -1 : 1);
  else return;
  event.preventDefault();
  event.stopPropagation();
}

onBeforeUnmount(() => {
  document.body.style.overflow = '';
  document.removeEventListener('keydown', onKeydown);
});
</script>

<style scoped>
.lightbox-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 9999px;
  color: white;
  background: rgba(255, 255, 255, 0.1);
  transition: background 0.2s;
}

.lightbox-btn:hover {
  background: rgba(255, 255, 255, 0.25);
}

.lightbox-btn:focus-visible {
  outline: 2px solid white;
  outline-offset: 2px;
}

.play-badge {
  position: absolute;
  inset: 0;
  margin: auto;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 3.5rem;
  height: 3.5rem;
  padding-left: 0.2rem;
  border-radius: 9999px;
  color: white;
  background: rgba(15, 23, 42, 0.55);
  backdrop-filter: blur(4px);
  transition: background 0.2s;
}

.group:hover .play-badge {
  background: rgba(37, 99, 235, 0.8);
}

.lightbox-enter-active,
.lightbox-leave-active {
  transition: opacity 0.25s ease;
}

.lightbox-enter-from,
.lightbox-leave-to {
  opacity: 0;
}
</style>
