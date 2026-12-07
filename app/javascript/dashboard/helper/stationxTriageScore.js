// StationX: HAL's triage score for a ticket (Nathan 2026-12-07), stored as the conversation custom attribute
// `triage_score` (0-10). Valid = a JSON number or a digit string; anything else counts as "no score".
// The server applies the same rule in SortHandler#sort_on_triage_score; keep the two in step.
// Design: ~/.claude/context/projects/chatwoot/triage-score-spec.md (HAL).
const SCORE_PATTERN = /^[0-9]+(\.[0-9]+)?$/;

export const getTriageScore = conversation => {
  const raw = conversation?.custom_attributes?.triage_score;
  if (typeof raw !== 'number' && typeof raw !== 'string') return null;
  const text = String(raw);
  return SCORE_PATTERN.test(text) ? Number(text) : null;
};
