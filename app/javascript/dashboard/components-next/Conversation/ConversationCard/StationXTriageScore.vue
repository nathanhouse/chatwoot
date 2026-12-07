<script setup>
// StationX: the triage score as a coloured number the size of a label chip, placed above the contact avatar by
// the cards (Nathan 2026-12-07).
import { computed } from 'vue';
import {
  displayTriageScore,
  getTriageScore,
  triageScoreTone,
} from 'dashboard/helper/stationxTriageScore';

const props = defineProps({
  chat: { type: Object, required: true },
});

const TONES = {
  red: 'bg-n-ruby-3 text-n-ruby-11',
  amber: 'bg-n-amber-3 text-n-amber-12',
  blue: 'bg-n-blue-3 text-n-blue-12',
  grey: 'bg-n-slate-4 text-n-slate-12',
  neutral: 'bg-n-slate-2 text-n-slate-11 outline outline-1 outline-n-slate-6',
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
    class="triage-score inline-flex items-center justify-center flex-shrink-0 h-5 min-w-[1.5rem] px-1.5 rounded-md text-xs leading-5 font-semibold tabular-nums"
    :class="TONES[tone]"
    :data-tone="tone"
  >
    {{ score }}
  </span>
</template>
