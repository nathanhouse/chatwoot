// StationX: in dark mode an HTML email keeps its own (light-theme) colours, e.g. #444 text, and was drawn on the
// dark bubble at 1.5:1 contrast (Alan 2026-11-28). HTML email bodies now sit on a light "paper" panel
// (.letter-paper, styled for .dark only). Decision D1, Nathan 2026-11-30.
import { defineComponent, ref } from 'vue';
import { mount } from '@vue/test-utils';
import EmailBubble from '../Email/Index.vue';
import { provideMessageContext } from '../../provider.js';
import { MESSAGE_TYPES } from 'next/message/constants.js';

vi.mock('dashboard/composables/useTranslations', async () => {
  const { ref: vueRef } = await import('vue');
  return {
    useTranslations: () => ({
      hasTranslations: vueRef(false),
      translationContent: vueRef(''),
    }),
  };
});

const mountEmail = email => {
  const TestHost = defineComponent({
    components: { EmailBubble },
    setup() {
      provideMessageContext({
        content: ref('Hi Nathan'),
        contentAttributes: ref({ email }),
        attachments: ref([]),
        messageType: ref(MESSAGE_TYPES.INCOMING),
      });
    },
    template: '<EmailBubble />',
  });
  return mount(TestHost, {
    global: {
      mocks: { $t: key => key },
      stubs: {
        BaseBubble: { template: '<div><slot /></div>' },
        EmailMeta: true,
        TranslationToggle: true,
        AttachmentChips: true,
        Icon: true,
      },
    },
  });
};

describe('Email bubble paper panel (StationX)', () => {
  it('puts an HTML email body on the paper panel', () => {
    const wrapper = mountEmail({
      htmlContent: { full: '<p style="color:#444444">Hi Nathan</p>' },
    });

    const paper = wrapper.find('.letter-paper');
    expect(paper.exists()).toBe(true);
    expect(paper.find('.letter-render').exists()).toBe(true);
  });

  it('leaves a plain-text email on the bubble', () => {
    const wrapper = mountEmail({ textContent: { full: 'Hi Nathan' } });

    expect(wrapper.find('.letter-paper').exists()).toBe(false);
  });
});
