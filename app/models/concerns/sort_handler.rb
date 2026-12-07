module SortHandler
  extend ActiveSupport::Concern

  class_methods do
    def sort_on_last_activity_at(sort_direction = :desc)
      order(last_activity_at: sort_direction)
    end

    def sort_on_created_at(sort_direction = :asc)
      # The id tie-breaker keeps pagination stable when created_at values collide.
      order(created_at: sort_direction, id: sort_direction)
    end

    def sort_on_priority(sort_direction = :desc)
      order(generate_sql_query("priority #{sort_direction.to_s.upcase} NULLS LAST, last_activity_at DESC"))
    end

    def sort_on_priority_created_at(sort_direction = :desc)
      order(generate_sql_query("priority #{sort_direction.to_s.upcase} NULLS LAST, created_at ASC"))
    end

    def sort_on_waiting_since(sort_direction = :asc)
      order(generate_sql_query("(waiting_since IS NULL), waiting_since #{sort_direction.to_s.upcase}, created_at ASC"))
    end

    # StationX: HAL's triage score, custom attribute `triage_score` (0-10), Nathan 2026-12-07. A JSON number or digit
    # string counts; anything else is "no score" (never a cast error). Unscored last in BOTH directions, then newest
    # activity, then newest display_id (stable pages; the client tie-breaks on the same id). Columns are qualified:
    # contacts also has custom_attributes and last_activity_at. Client twin: helper/stationxTriageScore.js.
    def sort_on_triage_score(sort_direction = :desc)
      direction = sort_direction.to_s.casecmp?('asc') ? 'ASC' : 'DESC'
      score = "conversations.custom_attributes->>'triage_score'"
      order(Arel.sql("CASE WHEN #{score} ~ '^[0-9]+(\\.[0-9]+)?$' THEN (#{score})::numeric END #{direction} NULLS LAST, " \
                     'conversations.last_activity_at DESC, conversations.display_id DESC'))
    end

    def last_messaged_conversations
      Message.except(:order).select(
        'DISTINCT ON (conversation_id) conversation_id, id, created_at, message_type'
      ).order('conversation_id, created_at DESC')
    end

    def sort_on_last_user_message_at
      order('grouped_conversations.message_type', 'grouped_conversations.created_at ASC')
    end

    private

    def generate_sql_query(query)
      Arel::Nodes::SqlLiteral.new(sanitize_sql_for_order(query))
    end
  end
end
