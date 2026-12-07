// StationX: the triage score shows as a coloured number above the contact avatar, both list layouts
// (Nathan 2026-12-07).
import { shallowMount, mount } from '@vue/test-utils';
import ConversationCardExpanded from 'dashboard/components-next/Conversation/ConversationCard/ConversationCardExpanded.vue';
import ConversationCard from 'dashboard/components/widgets/conversation/ConversationCard.vue';
import { triageScoreTone } from 'dashboard/helper/stationxTriageScore';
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

describe('triageScoreTone', () => {
  it.each([
    [10, 'red'],
    [9, 'red'],
    [8.5, 'amber'],
    [7, 'amber'],
    [6, 'blue'],
    [4, 'blue'],
    [3, 'grey'],
    [1, 'grey'],
    [0.5, 'neutral'],
    [0, 'neutral'],
  ])('%s → %s', (score, tone) => {
    expect(triageScoreTone(score)).toBe(tone);
  });
});

describe('StationXTriageScore', () => {
  const render = (chat, props = {}) =>
    mount(StationXTriageScore, {
      props: { chat, ...props },
      global: { directives: { tooltip: {} }, mocks: { $t: key => key } },
    });

  it('shows the score as a number in its colour band', () => {
    const badge = render(chatWith({ triage_score: 10 }));
    expect(badge.text()).toBe('10');
    expect(badge.attributes('data-tone')).toBe('red');
    expect(badge.classes()).toContain('text-n-ruby-11');
  });

  it('shows 0, which is a real score, in the neutral band', () => {
    const badge = render(chatWith({ triage_score: 0 }));
    expect(badge.text()).toBe('0');
    expect(badge.attributes('data-tone')).toBe('neutral');
  });

  it('shows a long decimal to one place, coloured by what it shows', () => {
    const badge = render(chatWith({ triage_score: 6.6666667 }));
    expect(badge.text()).toBe('6.7');
    expect(badge.attributes('data-tone')).toBe('blue');
    expect(
      render(chatWith({ triage_score: 8.96 })).attributes('data-tone')
    ).toBe('red');
  });

  it('has a smaller size for the one-line expanded row', () => {
    expect(
      render(chatWith({ triage_score: 5 }), { size: 'xs' }).classes()
    ).toContain('h-3');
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

describe('ConversationCard (compact) triage score', () => {
  const mountCard = (chat, props = {}) =>
    shallowMount(ConversationCard, {
      props: { chat, currentContact, inbox: { id: 1 }, ...props },
      global: { stubs: { 'fluent-icon': true } },
    });

  it('puts the badge in the avatar column, absolutely positioned (card height unchanged)', () => {
    const badge = mountCard(chatWith({ triage_score: 6 })).findComponent(
      StationXTriageScore
    );
    expect(badge.exists()).toBe(true);
    expect(badge.props('chat').custom_attributes.triage_score).toBe(6);
    expect(badge.classes()).toContain('absolute');
  });

  it('does not open the meta row above the name, so the card keeps its upstream height', () => {
    const wrapper = mountCard(chatWith({ triage_score: 0 }));
    expect(wrapper.vm.$.setupState.showMetaSection).toBeFalsy();
  });

  it('shows no badge where the avatar is hidden', () => {
    const wrapper = mountCard(chatWith({ triage_score: 6 }), {
      hideThumbnail: true,
    });
    expect(wrapper.findComponent(StationXTriageScore).exists()).toBe(false);
  });
});

describe('ConversationCardExpanded triage score', () => {
  it('puts a small badge above the contact avatar', () => {
    const badge = shallowMount(ConversationCardExpanded, {
      props: {
        chat: chatWith({ triage_score: 9 }),
        currentContact,
        inbox: { id: 1 },
      },
      global: { stubs: { 'fluent-icon': true } },
    }).findComponent(StationXTriageScore);
    expect(badge.props('size')).toBe('xs');
    expect(badge.classes()).toEqual(
      expect.arrayContaining(['absolute', 'bottom-full'])
    );
  });
});
