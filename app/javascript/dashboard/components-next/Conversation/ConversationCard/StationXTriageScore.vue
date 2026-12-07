<script setup>
// StationX: the triage score as a small coloured number, placed above the contact avatar by the cards
// (Nathan 2026-12-07).
import { computed } from 'vue';
import {
  displayTriageScore,
  getTriageScore,
  triageScoreTone,
} from 'dashboard/helper/stationxTriageScore';

const props = defineProps({
  chat: { type: Object, required: true },
  // 'sm' = compact card, 'xs' = the one-line expanded row (12px of room above its avatar)
  size: { type: String, default: 'sm' },
});

const TONES = {
  red: 'bg-n-ruby-3 text-n-ruby-11',
  amber: 'bg-n-amber-3 text-n-amber-12',
  blue: 'bg-n-blue-3 text-n-blue-12',
  grey: 'bg-n-slate-4 text-n-slate-12',
  neutral: 'bg-n-slate-2 text-n-slate-11 outline outline-1 outline-n-slate-6',
};
const SIZES = {
  sm: 'h-3.5 min-w-[1.125rem] px-1 text-[0.625rem] leading-[0.875rem]',
  xs: 'h-3 min-w-[1rem] px-0.5 text-[0.5625rem] leading-3',
};

const score = computed(() => {
  const raw = getTriageScore(props.chat);
  return raw === null ? null : displayTriageScore(raw);
});
const tone = computed(() =>
  score.value === null ? null : triageScoreTone(score.value)
);
</script>

<template>
  <span
    v-if="score !== null"
    v-tooltip.top="$t('CHAT_LIST.TRIAGE_SCORE_TOOLTIP')"
    class="triage-score z-[1] inline-flex items-center justify-center rounded font-semibold tabular-nums pointer-events-auto"
    :class="[TONES[tone], SIZES[size] || SIZES.sm]"
    :data-tone="tone"
  >
    {{ score }}
  </span>
</template>
