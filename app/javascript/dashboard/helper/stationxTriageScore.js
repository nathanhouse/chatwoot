// StationX: HAL's triage score for a ticket (Nathan 2026-12-07), stored as the conversation custom attribute
// `triage_score` (0-10). Valid = a JSON number or a digit string; anything else counts as "no score".
// The server applies the same rule in StationxTriageScoreSort; keep the two in step.
// Design: ~/.claude/context/projects/chatwoot/triage-score-spec.md (HAL).
const SCORE_PATTERN = /^[0-9]+(\.[0-9]+)?$/;

export const getTriageScore = conversation => {
  const raw = conversation?.custom_attributes?.triage_score;
  if (typeof raw !== 'number' && typeof raw !== 'string') return null;
  const text = String(raw);
  return SCORE_PATTERN.test(text) ? Number(text) : null;
};

// What the badge shows: whole numbers as they are, anything else to one decimal (keeps the badge narrow).
export const displayTriageScore = score =>
  Number.isInteger(score) ? score : Math.round(score * 10) / 10;

// Colour band, judged on the DISPLAYED value (Nathan 2026-12-07: "10's red, et cetera"): 9-10 red · 7-8 amber · 4-6 blue · 1-3 grey · 0 neutral.
export const triageScoreTone = score => {
  if (score >= 9) return 'red';
  if (score >= 7) return 'amber';
  if (score >= 4) return 'blue';
  if (score >= 1) return 'grey';
  return 'neutral';
};
