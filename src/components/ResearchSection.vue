<template>
  <section id="research" class="py-20 bg-gray-50">
    <div class="container-custom">
      <div class="text-center mb-16">
        <h2 class="text-4xl md:text-5xl font-bold text-gray-900 mb-4 heading-section">{{ t.research.heading }}</h2>
        <p class="text-xl text-gray-600 max-w-3xl mx-auto text-body">
          {{ content.intro }}
        </p>
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <a v-for="area in researchAreas" :key="area.id" :href="`/research/${area.id}/`" class="card block group transform transition-all duration-300 hover:-translate-y-2">
          <div class="relative h-48 overflow-hidden">
            <div :class="`absolute inset-0 bg-gradient-to-br ${area.gradient}`"></div>
            <div class="absolute inset-0 flex items-center justify-center">
              <component :is="area.icon" class="w-20 h-20 text-white opacity-80" />
            </div>
          </div>
          <div class="p-6">
            <h3 class="text-xl font-semibold text-gray-900 mb-3 heading-card">{{ area.title }}</h3>
                        <ul class="space-y-2">
              <li v-for="topic in area.topics" :key="topic" class="flex items-start">
                <svg class="w-5 h-5 text-blue-500 mt-0.5 me-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
                </svg>
                <span class="text-sm text-gray-700 text-body">{{ topic }}</span>
              </li>
            </ul>
          </div>
        </a>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { lookOf } from './researchLooks';
import { defaultLocale, getStrings, type Locale } from '../i18n';

export interface ResearchArea {
  id: string;
  title: string;
  topics: string[];
}

const props = withDefaults(defineProps<{
  content: { intro: string; areas: ResearchArea[] };
  locale?: Locale;
}>(), {
  locale: defaultLocale,
});

const t = computed(() => getStrings(props.locale));



const researchAreas = computed(() =>
  props.content.areas.map((area) => ({ ...area, ...lookOf(area.id) }))
);
</script>

<style scoped>
/* Typography is handled by global.css classes */
</style>
