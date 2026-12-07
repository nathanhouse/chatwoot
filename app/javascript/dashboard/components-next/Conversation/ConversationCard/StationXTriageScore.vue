<script setup>
// StationX: the triage score as a small number on the ticket card (Nathan 2026-12-07).
import { computed } from 'vue';
import { getTriageScore } from 'dashboard/helper/stationxTriageScore';

const props = defineProps({
  chat: { type: Object, required: true },
});

const score = computed(() => getTriageScore(props.chat));
</script>

<template>
  <span
    v-if="score !== null"
    v-tooltip.top="$t('CHAT_LIST.TRIAGE_SCORE_TOOLTIP')"
    class="triage-score inline-flex items-center justify-center flex-shrink-0 min-w-[1.25rem] h-4 px-1 rounded-md text-xxs font-semibold leading-4 tabular-nums bg-n-amber-3 text-n-amber-11"
  >
    {{ score }}
  </span>
</template>
