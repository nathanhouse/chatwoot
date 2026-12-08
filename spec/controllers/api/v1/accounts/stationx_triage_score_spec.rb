# StationX: HAL sets a triage score through the API; the list sorts by it (Nathan 2026-12-07).
# Design: ~/.claude/context/projects/chatwoot/triage-score-spec.md (HAL).
require 'rails_helper'

RSpec.describe 'StationX triage score API', type: :request do
  let(:account) { create(:account) }
  let(:agent) { create(:user, account: account, role: :agent) }
  let(:inbox) { create(:inbox, account: account) }
  let(:headers) { agent.create_new_auth_token }

  def conv(score, activity_days_ago)
    attrs = score.nil? ? {} : { 'triage_score' => score }
    create(:conversation, account: account, inbox: inbox, assignee: agent, custom_attributes: attrs,
                          last_activity_at: activity_days_ago.days.ago)
  end

  before { create(:inbox_member, user: agent, inbox: inbox) }

  it 'sets the score without wiping the other custom attributes (merge: true)' do
    conversation = conv(nil, 1)
    conversation.update!(custom_attributes: { 'order_id' => '1' })

    post "/api/v1/accounts/#{account.id}/conversations/#{conversation.display_id}/custom_attributes",
         headers: headers, params: { custom_attributes: { triage_score: 5 }, merge: true }, as: :json

    expect(response).to have_http_status(:success)
    expect(conversation.reload.custom_attributes).to eq({ 'order_id' => '1', 'triage_score' => 5 })
  end

  it 'lists conversations highest score first with sort_by=triage_score_desc' do
    four = conv(4, 1)
    six_older = conv(6, 3)
    none = conv(nil, 0)
    six_newer = conv(6, 2)

    get "/api/v1/accounts/#{account.id}/conversations",
        headers: headers, params: { status: 'open', assignee_type: 'me', sort_by: 'triage_score_desc' }

    expect(response).to have_http_status(:success)
    ids = response.parsed_body['data']['payload'].pluck('id')
    expect(ids).to eq [six_newer, six_older, four, none].map(&:display_id)
    expect(response.parsed_body['data']['payload'].first['custom_attributes']).to eq({ 'triage_score' => 6 })
  end

  it 'honours the sort on the filter endpoint too' do
    low = conv(2, 0)
    high = conv(9, 4)

    post "/api/v1/accounts/#{account.id}/conversations/filter",
         headers: headers,
         params: { sort_by: 'triage_score_desc',
                   payload: [{ attribute_key: 'status', filter_operator: 'equal_to', values: ['open'] }] },
         as: :json

    expect(response).to have_http_status(:success)
    expect(response.parsed_body['payload'].pluck('id')).to eq [high, low].map(&:display_id)
  end
end
