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

  it('is the size of a label chip (20px tall, 12px text)', () => {
    expect(render(chatWith({ triage_score: 5 })).classes()).toEqual(
      expect.arrayContaining(['h-5', 'text-xs'])
    );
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
  const avatarColumn = wrapper =>
    wrapper.find('[data-testid="card-avatar-column"]');
  const avatar = wrapper => wrapper.findComponent({ name: 'Avatar' });

  it('puts the badge at the top of the avatar column and moves the avatar down under it', () => {
    const wrapper = mountCard(chatWith({ triage_score: 6 }));
    const badge = wrapper.findComponent(StationXTriageScore);
    expect(badge.exists()).toBe(true);
    expect(badge.classes()).not.toContain('absolute');
    expect(avatarColumn(wrapper).classes()).toEqual(
      expect.arrayContaining(['flex', 'flex-col', 'pt-3'])
    );
    expect(avatar(wrapper).classes()).toContain('mt-1.5');
  });

  it('leaves an unscored card exactly as upstream: no badge, avatar not moved', () => {
    const wrapper = mountCard(chatWith({}));
    expect(wrapper.findComponent(StationXTriageScore).exists()).toBe(false);
    expect(avatarColumn(wrapper).classes()).not.toContain('flex-col');
    expect(avatar(wrapper).classes()).toContain('mt-4');
  });

  it('does not open the meta row above the name', () => {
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
  const mountRow = chat =>
    shallowMount(ConversationCardExpanded, {
      props: { chat, currentContact, inbox: { id: 1 } },
      global: { stubs: { 'fluent-icon': true } },
    });

  it('puts the badge above the contact avatar in extra top padding; the row grows', () => {
    const wrapper = mountRow(chatWith({ triage_score: 9 }));
    const badge = wrapper.findComponent(StationXTriageScore);
    expect(badge.exists()).toBe(true);
    expect(badge.classes()).toEqual(
      expect.arrayContaining([
        'absolute',
        'bottom-full',
        'mb-1',
        'left-1/2',
        '-translate-x-1/2',
      ])
    );
    // positioned against the avatar wrapper, not the row (else it sits over the card above)
    const anchor = badge.element.parentElement;
    expect([...anchor.classList]).toContain('relative');
    expect(anchor).not.toBe(wrapper.element);
    expect(
      wrapper.findComponent({ name: 'CardAvatar' }).element.parentElement
    ).toBe(anchor);
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['min-h-12', 'pt-7', 'pb-2'])
    );
    expect(wrapper.classes()).not.toContain('h-12');
  });

  it('keeps an unscored row at the upstream fixed height with no badge or wrapper', () => {
    const wrapper = mountRow(chatWith({}));
    expect(wrapper.findComponent(StationXTriageScore).exists()).toBe(false);
    expect(wrapper.classes()).toContain('h-12');
    // the avatar sits straight in upstream's left section, not in a StationX wrapper
    const parent = wrapper.findComponent({ name: 'CardAvatar' }).element
      .parentElement;
    expect([...parent.classList]).toEqual(
      expect.arrayContaining(['gap-2', 'min-w-0', 'flex-1'])
    );
  });
});
