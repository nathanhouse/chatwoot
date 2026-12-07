# StationX: sort the ticket list by HAL's triage score (Nathan 2026-12-07).
# Design: ~/.claude/context/projects/chatwoot/triage-score-spec.md (HAL).
require 'rails_helper'

RSpec.describe StationxTriageScoreSort do
  let(:account) { create(:account) }
  let(:now) { Time.zone.now }
  let!(:six_newer) { conv(6, 1) }
  let!(:six_older) { conv(6, 5) }
  let!(:five) { conv(5, 9) }
  let!(:four) { conv(4, 2) }
  let!(:unscored_newer) { conv(:none, 0) }
  let!(:unscored_older) { conv(:none, 7) }

  let(:scope) { Conversation.where(account: account) }

  def conv(score, activity_days_ago)
    attrs = score.equal?(:none) ? {} : { 'triage_score' => score }
    create(:conversation, account: account, custom_attributes: attrs, last_activity_at: now - activity_days_ago.days)
  end

  describe 'Conversation.sort_on_triage_score' do
    it 'puts the highest score first, ties by newest activity, unscored last' do
      expect(scope.sort_on_triage_score(:desc).map(&:id))
        .to eq [six_newer, six_older, five, four, unscored_newer, unscored_older].map(&:id)
    end

    it 'puts the lowest score first and still keeps unscored last' do
      expect(scope.sort_on_triage_score(:asc).map(&:id))
        .to eq [four, five, six_newer, six_older, unscored_newer, unscored_older].map(&:id)
    end

    it 'treats a digit string as a score and junk as no score, without raising' do
      seven_string = conv('7', 3)
      junk = [conv('high', 1), conv(true, 1), conv(-1, 1), conv({ 'a' => 1 }, 1), conv('', 1), conv('1e2', 1)]

      ids = scope.sort_on_triage_score(:desc).map(&:id)

      expect(ids.first).to eq seven_string.id
      expect(ids.last(junk.size + 2)).to match_array(junk.map(&:id) + [unscored_newer.id, unscored_older.id])
    end

    it 'sorts decimals numerically, not as text' do
      ten = conv(10, 3)
      nine_half = conv('9.5', 3)

      expect(scope.sort_on_triage_score(:desc).map(&:id).first(2)).to eq [ten.id, nine_half.id]
    end

    it 'keeps pagination stable when score and activity tie' do
      twins = Array.new(3) { create(:conversation, account: account, custom_attributes: { 'triage_score' => 3 }, last_activity_at: now) }

      expect(scope.sort_on_triage_score(:desc).map(&:id) & twins.map(&:id)).to eq twins.map(&:id).sort.reverse
    end

    it 'works when the query joins contacts, which also have custom_attributes and last_activity_at' do
      joined = scope.joins(:contact).where(contacts: { account_id: account.id })

      expect(joined.sort_on_triage_score(:desc).map(&:id).first).to eq six_newer.id
    end
  end

  describe 'ConversationFinder with a search term (messages join + DISTINCT paging)' do
    it 'sorts the matching conversations by score' do
      agent = create(:user, account: account, role: :administrator)
      [six_older, four, six_newer].each do |c|
        create(:inbox_member, user: agent, inbox: c.inbox)
        create(:message, conversation: c, account: account, content: 'refund please', message_type: :incoming)
      end

      Current.account = account
      result = ConversationFinder.new(agent, { q: 'refund', sort_by: 'triage_score_desc', assignee_type: 'all', page: 1 }).perform

      expect(result[:conversations].map(&:id)).to eq [six_newer, six_older, four].map(&:id)
    end
  end

  describe 'Conversations::SortService' do
    it 'maps triage_score_desc and triage_score_asc to the score sort' do
      expect(Conversations::SortService.apply(scope, 'triage_score_desc').map(&:id).first).to eq six_newer.id
      expect(Conversations::SortService.apply(scope, 'triage_score_asc').map(&:id).first).to eq four.id
    end

    it 'still falls back to last activity for an unknown key' do
      expect(Conversations::SortService.apply(scope, 'triage_score_sideways').map(&:id).first).to eq unscored_newer.id
    end
  end
end
