// StationX: the triage score shows as a number on each card, both list layouts (Nathan 2026-12-07).
import { shallowMount, mount } from '@vue/test-utils';
import ConversationCardExpanded from 'dashboard/components-next/Conversation/ConversationCard/ConversationCardExpanded.vue';
import ConversationCard from 'dashboard/components/widgets/conversation/ConversationCard.vue';
import StationXTriageScore from '../StationXTriageScore.vue';

const chatWith = customAttributes => ({
  id: 1,
  labels: [],
  messages: [],
  priority: null,
  unread_count: 0,
  timestamp: 1700000000,
  created_at: 1700000000,
  custom_attributes: customAttributes,
});
const currentContact = {
  name: 'Jane Doe',
  thumbnail: '',
  availability_status: 'offline',
};

describe('StationXTriageScore', () => {
  const render = chat =>
    mount(StationXTriageScore, {
      props: { chat },
      global: { directives: { tooltip: {} }, mocks: { $t: key => key } },
    });

  it('shows the score as a number', () => {
    expect(render(chatWith({ triage_score: 6 })).text()).toBe('6');
  });

  it('shows 0, which is a real score', () => {
    expect(render(chatWith({ triage_score: 0 })).text()).toBe('0');
  });

  it.each([
    [{}],
    [{ triage_score: 'high' }],
    [{ triage_score: null }],
    [undefined],
  ])('renders nothing without a valid score (%j)', attrs => {
    expect(render(chatWith(attrs)).html()).not.toContain('triage-score');
  });
});

describe.each([
  ['ConversationCard', ConversationCard],
  ['ConversationCardExpanded', ConversationCardExpanded],
])('%s triage score', (_name, Component) => {
  const mountCard = chat =>
    shallowMount(Component, {
      props: { chat, currentContact, inbox: { id: 1 } },
      global: { stubs: { 'fluent-icon': true } },
    });

  it('renders the score badge for a scored conversation', () => {
    const badge = mountCard(chatWith({ triage_score: 6 })).findComponent(
      StationXTriageScore
    );
    expect(badge.exists()).toBe(true);
    expect(badge.props('chat').custom_attributes.triage_score).toBe(6);
  });
});

describe('ConversationCard without a score', () => {
  it('keeps the meta row hidden, as upstream does (no score, no priority, no assignee)', () => {
    const wrapper = shallowMount(ConversationCard, {
      props: { chat: chatWith({}), currentContact, inbox: { id: 1 } },
      global: { stubs: { 'fluent-icon': true } },
    });
    expect(wrapper.vm.$.setupState.showMetaSection).toBeFalsy();
    expect(wrapper.findComponent(StationXTriageScore).exists()).toBe(false);
  });

  it('shows the meta row when there is a score', () => {
    const wrapper = shallowMount(ConversationCard, {
      props: {
        chat: chatWith({ triage_score: 0 }),
        currentContact,
        inbox: { id: 1 },
      },
      global: { stubs: { 'fluent-icon': true } },
    });
    expect(wrapper.vm.$.setupState.showMetaSection).toBeTruthy();
  });
});
