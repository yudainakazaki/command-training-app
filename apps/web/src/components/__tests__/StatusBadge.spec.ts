import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { i18n } from '@/i18n';
import StatusBadge from '../StatusBadge.vue';

describe('StatusBadge', () => {
  const mountWith = (tone: 'ok' | 'degraded' | 'error' | 'loading') =>
    mount(StatusBadge, {
      props: { tone },
      global: { plugins: [i18n] },
    });

  it('renders the operational label and green dot for the ok tone', () => {
    const wrapper = mountWith('ok');
    expect(wrapper.text()).toContain('Operational');
    expect(wrapper.html()).toContain('bg-green-500');
  });

  it('renders a pulsing dot while loading', () => {
    const wrapper = mountWith('loading');
    expect(wrapper.html()).toContain('animate-pulse');
  });
});
