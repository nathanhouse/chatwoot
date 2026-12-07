// StationX: the Order-by menu offers the triage score, and the choice is saved like the others (Nathan 2026-12-07).
import { shallowMount } from '@vue/test-utils';
import { createStore } from 'vuex';
import ConversationBasicFilter from '../ConversationBasicFilter.vue';

const updateUISettings = vi.fn();
vi.mock('dashboard/composables/useUISettings', async () => {
  const { ref } = await import('vue');
  return {
    useUISettings: () => ({
      uiSettings: ref({ conversations_filter_by: { status: 'open' } }),
      updateUISettings,
    }),
  };
});

const setChatSortFilter = vi.fn();
const mountMenu = () =>
  shallowMount(ConversationBasicFilter, {
    props: { isOnExpandedLayout: false },
    global: {
      plugins: [
        createStore({
          getters: {
            getChatStatusFilter: () => 'open',
            getChatSortFilter: () => 'last_activity_at_desc',
          },
          actions: { setChatSortFilter, setChatStatusFilter: vi.fn() },
        }),
      ],
      mocks: { $t: key => key },
    },
  });

describe('ConversationBasicFilter triage score options', () => {
  it('offers highest first and lowest first', () => {
    const options = mountMenu().vm.$.setupState.chatSortOptions;
    expect(options.map(o => o.value)).toEqual(
      expect.arrayContaining(['triage_score_desc', 'triage_score_asc'])
    );
    expect(options.find(o => o.value === 'triage_score_desc').label).toBe(
      'CHAT_LIST.SORT_ORDER_ITEMS.triage_score_desc.TEXT'
    );
  });

  it('applies and saves the score sort', () => {
    mountMenu().vm.$.setupState.handleSortChange('triage_score_desc');

    expect(setChatSortFilter).toHaveBeenCalledWith(
      expect.anything(),
      'triage_score_desc'
    );
    expect(updateUISettings).toHaveBeenCalledWith({
      conversations_filter_by: {
        status: 'open',
        order_by: 'triage_score_desc',
      },
    });
  });
});
