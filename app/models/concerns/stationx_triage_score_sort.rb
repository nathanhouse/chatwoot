# StationX: sort tickets by HAL's triage score — custom attribute `triage_score` (0-10), Nathan 2026-12-07.
# Design: ~/.claude/context/projects/chatwoot/triage-score-spec.md (HAL). Included by SortHandler; used by
# Conversations::SortService (triage_score_desc / triage_score_asc). Client twin: helper/stationxTriageScore.js.
module StationxTriageScoreSort
  extend ActiveSupport::Concern

  # A JSON number or digit string counts; anything else is "no score" — never a cast error.
  SCORE_SQL = "CASE WHEN conversations.custom_attributes->>'triage_score' ~ '^[0-9]+(\\.[0-9]+)?$' " \
              "THEN (conversations.custom_attributes->>'triage_score')::numeric END".freeze

  class_methods do
    # Unscored last in BOTH directions, then newest activity, then newest display_id (stable pages; the store's id IS
    # the display_id). Columns qualified: contacts also has custom_attributes and last_activity_at.
    def sort_on_triage_score(sort_direction = :desc)
      direction = sort_direction.to_s.casecmp?('asc') ? 'ASC' : 'DESC'
      order(Arel.sql("#{SCORE_SQL} #{direction} NULLS LAST, conversations.last_activity_at DESC, conversations.display_id DESC"))
    end
  end
end
