import { createApp, nextTick, ref } from 'vue';
import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import FeiUI, {
  FAlert,
  FAppShell,
  FBadge,
  FButton,
  FCheckbox,
  FCheckboxGroup,
  FDescriptionItem,
  FDescriptions,
  FDrawer,
  FIcon,
  FInput,
  FModal,
  FPagination,
  FRadioGroup,
  FSelect,
  FStatCard,
  FSteps,
  FSwitch,
  FTabPane,
  FTable,
  FTabs,
  FTag,
  FTooltip,
  setTheme,
  toast,
  toggleTheme,
  useTheme,
} from '../src/index';

afterEach(() => {
  toast.clear();
  document.body.innerHTML = '';
});

describe('FeiUI Plugin', () => {
  it('registers all F* components via app.use(FeiUI)', () => {
    const host = document.createElement('div');
    const app = createApp({ template: '<div />' });
    app.use(FeiUI);
    expect(app.component('FButton')).toBeDefined();
    expect(app.component('FTable')).toBeDefined();
    expect(app.component('FModal')).toBeDefined();
    expect(app.component('FAppShell')).toBeDefined();
    app.mount(host);
    app.unmount();
  });
});

describe('Basic & Feedback', () => {
  it('FButton handles variants, sizes, disabled and loading states', async () => {
    const onClick = vi.fn();
    const wrapper = mount(FButton, {
      props: { variant: 'primary', size: 'lg', onClick },
      slots: { default: '提交' },
    });
    expect(wrapper.classes()).toContain('f-btn--primary');
    expect(wrapper.classes()).toContain('f-btn--lg');
    await wrapper.trigger('click');
    expect(onClick).toHaveBeenCalledTimes(1);

    await wrapper.setProps({ loading: true });
    await wrapper.trigger('click');
    expect(onClick).toHaveBeenCalledTimes(1);

    await wrapper.setProps({ loading: false, disabled: true });
    await wrapper.trigger('click');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('FAlert renders title/content and closes when close button clicked', async () => {
    const wrapper = mount(FAlert, {
      props: { tone: 'warn', title: '警告', closable: true },
      slots: { default: '磁盘空间不足' },
    });
    expect(wrapper.text()).toContain('警告');
    expect(wrapper.text()).toContain('磁盘空间不足');
    await wrapper.find('.f-alert__close').trigger('click');
    expect(wrapper.find('.f-alert').exists()).toBe(false);
    expect(wrapper.emitted('close')).toHaveLength(1);
  });

  it('toast API shows, clears, and auto-dismisses messages', async () => {
    vi.useFakeTimers();
    toast.success('保存成功', 1000);
    await nextTick();
    expect(document.body.textContent).toContain('保存成功');

    vi.advanceTimersByTime(1100);
    await nextTick();
    expect(document.body.textContent).not.toContain('保存成功');

    toast.error('失败消息', 5000);
    await nextTick();
    expect(document.body.textContent).toContain('失败消息');
    toast.clear();
    await nextTick();
    expect(document.body.textContent).not.toContain('失败消息');
    vi.useRealTimers();
  });

  it('FModal and FDrawer teleport to body, emit confirm, and close on ESC', async () => {
    const modal = mount(FModal, {
      props: { open: true, title: '编辑配置' },
      slots: { default: '<p>Modal Body</p>' },
    });
    await nextTick();
    expect(document.body.textContent).toContain('编辑配置');
    await modal.findAllComponents(FButton).find((b) => b.text() === '确定')?.trigger('click');
    expect(modal.emitted('confirm')).toHaveLength(1);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await nextTick();
    expect(modal.emitted('update:open')?.[0]).toEqual([false]);
    modal.unmount();

    const drawer = mount(FDrawer, {
      props: { open: true, title: '节点详情', placement: 'left' },
      slots: { default: '<p>Drawer Body</p>' },
    });
    await nextTick();
    expect(document.body.querySelector('.f-drawer--left')).not.toBeNull();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await nextTick();
    expect(drawer.emitted('update:open')?.[0]).toEqual([false]);
    drawer.unmount();
  });
});

describe('FTooltip', () => {
  const rect = (left: number, top: number, width: number, height: number) => ({
    left,
    top,
    width,
    height,
    right: left + width,
    bottom: top + height,
    x: left,
    y: top,
    toJSON: () => ({}),
  });

  // happy-dom 没有布局,尺寸全为 0;按类名分别给出触发元素与提示气泡的矩形
  function mockRects(trigger: ReturnType<typeof rect>, panel: ReturnType<typeof rect>) {
    return vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: Element
    ) {
      if (this.classList.contains('f-tooltip')) return panel;
      if (this.classList.contains('f-tooltip-wrap')) return trigger;
      return rect(0, 0, 0, 0);
    });
  }

  function mockViewport(width: number, height: number) {
    const originals = ['innerWidth', 'innerHeight'].map((key) => [
      key,
      Object.getOwnPropertyDescriptor(window, key),
    ] as const);
    Object.defineProperty(window, 'innerWidth', { value: width, configurable: true, writable: true });
    Object.defineProperty(window, 'innerHeight', { value: height, configurable: true, writable: true });
    return () => {
      for (const [key, descriptor] of originals) {
        if (descriptor) Object.defineProperty(window, key, descriptor);
      }
    };
  }

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('teleports to body, floats 7px above the trigger, and keeps the tooltip z-index token', async () => {
    const restoreViewport = mockViewport(1280, 800);
    mockRects(rect(400, 400, 80, 32), rect(0, 0, 60, 24));
    const wrapper = mount(FTooltip, {
      props: { content: '保存' },
      slots: { default: '<button class="tip-btn">保存</button>' },
    });

    await wrapper.find('.f-tooltip-wrap').trigger('mouseenter');
    await nextTick();
    await nextTick();

    const tip = document.body.querySelector('.f-tooltip') as HTMLElement;
    expect(tip).toBeTruthy();
    expect(tip.getAttribute('role')).toBe('tooltip');
    expect(tip.textContent?.trim()).toBe('保存');
    expect(wrapper.find('.f-tooltip').exists()).toBe(false);
    expect(tip.style.position).toBe('fixed');
    expect(tip.style.top).toBe('369px');
    expect(tip.style.left).toBe('410px');
    expect(tip.getAttribute('style')).toContain('z-index: var(--fei-z-tooltip)');

    await wrapper.find('.f-tooltip-wrap').trigger('mouseleave');
    await nextTick();
    expect(document.body.querySelector('.f-tooltip')).toBeNull();
    wrapper.unmount();
    restoreViewport();
  });

  it('flips below and stays inside the viewport when there is no room above', async () => {
    const restoreViewport = mockViewport(1280, 800);
    mockRects(rect(0, 6, 10, 32), rect(0, 0, 60, 24));
    const wrapper = mount(FTooltip, {
      props: { content: '贴边' },
      slots: { default: '<button class="tip-btn">贴边</button>' },
    });

    await wrapper.find('.f-tooltip-wrap').trigger('mouseenter');
    await nextTick();
    await nextTick();

    const tip = document.body.querySelector('.f-tooltip') as HTMLElement;
    expect(tip.style.top).toBe('45px');
    expect(tip.style.left).toBe('8px');
    wrapper.unmount();
    restoreViewport();
  });

  it('multiline wraps long content within maxWidth and keeps newlines', async () => {
    const content = '第一行说明。\n第二行说明。';
    const wrapper = mount(FTooltip, {
      props: { content, multiline: true },
      slots: { default: '<button class="tip-btn">长</button>' },
    });

    await wrapper.find('.f-tooltip-wrap').trigger('mouseenter');
    await nextTick();

    const tip = document.body.querySelector('.f-tooltip') as HTMLElement;
    expect(tip.classList.contains('is-multiline')).toBe(true);
    expect(tip.style.maxWidth).toBe('320px');
    expect(tip.textContent?.trim()).toBe(content);

    await wrapper.setProps({ maxWidth: 480 });
    expect(tip.style.maxWidth).toBe('480px');
    await wrapper.setProps({ maxWidth: '50vw' });
    expect(tip.style.maxWidth).toBe('50vw');

    await wrapper.setProps({ multiline: false });
    expect(tip.classList.contains('is-multiline')).toBe(false);
    expect(tip.style.maxWidth).not.toBe('50vw');
    wrapper.unmount();
  });

  it('teleport=false keeps the tooltip in place with the placement class', async () => {
    const wrapper = mount(FTooltip, {
      props: { content: '就地', teleport: false, placement: 'bottom' },
      slots: { default: '<button class="tip-btn">就地</button>' },
    });

    await wrapper.find('.f-tooltip-wrap').trigger('mouseenter');

    const tip = wrapper.find('.f-tooltip');
    expect(tip.exists()).toBe(true);
    expect(tip.classes()).toContain('f-tooltip--bottom');
    expect(tip.classes()).not.toContain('is-floating');
    expect((tip.element as HTMLElement).style.position).toBe('');
    expect(document.body.querySelector('.f-tooltip')).toBeNull();
  });

  it('follows focus of the trigger and shows nothing when disabled or empty', async () => {
    const wrapper = mount(FTooltip, {
      props: { content: '提示' },
      slots: { default: '<input class="tip-input" />' },
    });

    await wrapper.find('.tip-input').trigger('focusin');
    await nextTick();
    expect(document.body.querySelector('.f-tooltip')).not.toBeNull();
    await wrapper.find('.tip-input').trigger('focusout');
    await nextTick();
    expect(document.body.querySelector('.f-tooltip')).toBeNull();

    await wrapper.setProps({ disabled: true });
    await wrapper.find('.f-tooltip-wrap').trigger('mouseenter');
    await nextTick();
    expect(document.body.querySelector('.f-tooltip')).toBeNull();

    await wrapper.setProps({ disabled: false, content: '' });
    await wrapper.find('.f-tooltip-wrap').trigger('mouseenter');
    await nextTick();
    expect(document.body.querySelector('.f-tooltip')).toBeNull();
    wrapper.unmount();
  });
});

describe('Form Controls', () => {
  it('FInput supports v-model, clearable, password toggle, and textarea', async () => {
    const val = ref('hello');
    const wrapper = mount(FInput, {
      props: {
        modelValue: val.value,
        clearable: true,
        'onUpdate:modelValue': (v: string) => {
          val.value = v;
        },
      },
    });
    const input = wrapper.find('input');
    expect(input.element.value).toBe('hello');
    await wrapper.find('.f-input__action').trigger('click');
    expect(val.value).toBe('');

    const pw = mount(FInput, { props: { type: 'password', modelValue: 'secret' } });
    expect(pw.find('input').attributes('type')).toBe('password');
    await pw.find('.f-input__action').trigger('click');
    expect(pw.find('input').attributes('type')).toBe('text');

    const ta = mount(FInput, { props: { type: 'textarea', modelValue: 'multi' } });
    expect(ta.find('textarea').exists()).toBe(true);
  });

  it('FSelect opens menu, selects option, and clears selection', async () => {
    const selected = ref<string | number | null>(null);
    const wrapper = mount(FSelect, {
      props: {
        modelValue: selected.value,
        clearable: true,
        options: [
          { label: '生产', value: 'prod' },
          { label: '测试', value: 'test' },
        ],
        'onUpdate:modelValue': (v: string | number | (string | number)[] | null) => {
          selected.value = Array.isArray(v) ? null : v;
        },
      },
    });
    await wrapper.find('.f-select__trigger').trigger('click');
    const options = Array.from(document.body.querySelectorAll('.f-select__option')) as HTMLElement[];
    expect(options).toHaveLength(2);
    options[0].click();
    await nextTick();
    expect(selected.value).toBe('prod');

    await wrapper.setProps({ modelValue: 'prod' });
    await wrapper.find('.f-select__clear').trigger('click');
    expect(selected.value).toBeNull();
    wrapper.unmount();
  });

  it('FSelect matches trigger width and resets right/bottom when teleported with long options', async () => {
    const longLabel =
      '● test-worker-very-long-hostname-example-intranet（内网 · 他人授权·只读权限与长描述文本）';
    const wrapper = mount(FSelect, {
      props: {
        teleport: true,
        options: [{ label: longLabel, value: 'w1' }],
      },
    });

    const triggerEl = wrapper.find('.f-select__trigger').element as HTMLElement;
    vi.spyOn(triggerEl, 'getBoundingClientRect').mockReturnValue({
      left: 320,
      right: 680,
      top: 200,
      bottom: 234,
      width: 360,
      height: 34,
      x: 320,
      y: 200,
      toJSON: () => ({}),
    });

    await wrapper.find('.f-select__trigger').trigger('click');
    await nextTick();
    await nextTick();

    const menu = document.body.querySelector('.f-select__menu') as HTMLElement;
    expect(menu).toBeTruthy();
    expect(menu.style.right).toBe('auto');
    expect(menu.style.bottom).toBe('auto');
    expect(menu.style.width).toBe('360px');
    expect(menu.style.left).toBe('320px');

    const option = document.body.querySelector('.f-select__option') as HTMLElement;
    const optionLabel = option.querySelector('.f-select__option-label') as HTMLElement;
    expect(option.getAttribute('title')).toBe(longLabel);
    expect(optionLabel.textContent).toBe(longLabel);

    wrapper.unmount();
  });

  it('FSwitch, FCheckboxGroup, and FRadioGroup emit updated values', async () => {
    const sw = mount(FSwitch, { props: { modelValue: false } });
    await sw.trigger('click');
    expect(sw.emitted('update:modelValue')?.[0]).toEqual([true]);

    const groupVal = ref<(string | number)[]>(['a']);
    const cg = mount({
      components: { FCheckboxGroup, FCheckbox },
      setup() {
        return { groupVal };
      },
      template: `
        <FCheckboxGroup v-model="groupVal">
          <FCheckbox value="a" label="A" />
          <FCheckbox value="b" label="B" />
        </FCheckboxGroup>
      `,
    });
    await cg.findAll('input[type="checkbox"]')[1].setValue(true);
    expect(groupVal.value).toEqual(['a', 'b']);

    const rg = mount(FRadioGroup, {
      props: {
        modelValue: 'x',
        variant: 'card',
        options: [
          { label: 'X', value: 'x', description: 'Desc X' },
          { label: 'Y', value: 'y', description: 'Desc Y' },
        ],
      },
    });
    await rg.findAll('.f-radio-card')[1].trigger('click');
    expect(rg.emitted('update:modelValue')?.[0]).toEqual(['y']);
  });
});

describe('Navigation & Data Display', () => {
  it('FTabs + FTabPane switches visible pane', async () => {
    const active = ref('one');
    const wrapper = mount({
      components: { FTabs, FTabPane },
      setup() {
        return { active };
      },
      template: `
        <FTabs v-model="active">
          <FTabPane name="one" label="第一项">Content One</FTabPane>
          <FTabPane name="two" label="第二项">Content Two</FTabPane>
        </FTabs>
      `,
    });
    await nextTick();
    expect(wrapper.text()).toContain('Content One');
    expect(wrapper.text()).not.toContain('Content Two');
    await wrapper.findAll('.f-tabs__tab')[1].trigger('click');
    expect(active.value).toBe('two');
    expect(wrapper.text()).toContain('Content Two');
  });

  it('FTable renders data, custom slot, selection, and empty state', async () => {
    const selected = ref<(string | number)[]>([]);
    const wrapper = mount(FTable, {
      props: {
        selectable: true,
        selectedKeys: selected.value,
        columns: [
          { key: 'id', title: 'ID' },
          { key: 'name', title: '名称' },
        ],
        data: [
          { id: 1, name: 'Node A' },
          { id: 2, name: 'Node B' },
        ],
        'onUpdate:selectedKeys': (keys: (string | number)[]) => {
          selected.value = keys;
        },
      },
      slots: {
        'cell-name': ({ value }: { value: string }) => `Host: ${value}`,
      },
    });
    expect(wrapper.text()).toContain('Host: Node A');
    await wrapper.find('thead input[type="checkbox"]').setValue(true);
    expect(selected.value).toEqual([1, 2]);

    await wrapper.setProps({ data: [] });
    expect(wrapper.find('.f-empty').exists()).toBe(true);
  });

  it('FPagination clamps and emits page changes', async () => {
    const wrapper = mount(FPagination, {
      props: { page: 1, pageSize: 10, total: 35 },
    });
    const btns = wrapper.findAll('.f-pagination__btn');
    await btns[2].trigger('click'); // page 2
    expect(wrapper.emitted('update:page')?.[0]).toEqual([2]);
  });

  it('FSteps, FBadge, FTag, FStatCard, FDescriptions, FAppShell render properly', async () => {
    const steps = mount(FSteps, {
      props: {
        current: 1,
        clickable: true,
        items: [{ title: 'Step 1' }, { title: 'Step 2' }],
      },
    });
    await steps.findAll('.f-step__trigger')[0].trigger('click');
    expect(steps.emitted('change')?.[0]).toEqual([0]);

    const badge = mount(FBadge, { props: { tone: 'success', dot: true }, slots: { default: 'OK' } });
    expect(badge.find('.f-badge__dot').exists()).toBe(true);

    const tag = mount(FTag, { props: { checkable: true, checked: false }, slots: { default: 'Tag' } });
    await tag.trigger('click');
    expect(tag.emitted('update:checked')?.[0]).toEqual([true]);

    const stat = mount(FStatCard, { props: { label: 'Runs', value: 42, tone: 'accent' } });
    expect(stat.text()).toContain('42');

    const desc = mount({
      components: { FDescriptions, FDescriptionItem },
      template: '<FDescriptions><FDescriptionItem label="Env">prod</FDescriptionItem></FDescriptions>',
    });
    expect(desc.text()).toContain('prod');

    const shell = mount(FAppShell, {
      props: {
        navItems: [{ key: 'home', label: 'Home', icon: 'home' }],
        activeKey: 'home',
        title: 'Main',
      },
    });
    await shell.find('.f-shell__rail-btn').trigger('click');
    expect(shell.emitted('select')?.[0]).toEqual(['home']);
  });
});

describe('Theme Manager', () => {
  it('updates html[data-theme] on setTheme and toggleTheme', () => {
    const { resolvedTheme } = useTheme();
    setTheme('dark');
    expect(resolvedTheme.value).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

    toggleTheme();
    expect(resolvedTheme.value).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('FIcon renders markdownDoc and mindmapDoc multi-tone SVG paths', () => {
    const mdIcon = mount(FIcon, { props: { name: 'markdownDoc', size: 16 } });
    expect(mdIcon.findAll('path')).toHaveLength(2);
    expect(mdIcon.findAll('rect')).toHaveLength(3);

    const mmIcon = mount(FIcon, { props: { name: 'mindmapDoc', size: 16 } });
    expect(mmIcon.findAll('path')).toHaveLength(1);
    expect(mmIcon.findAll('rect')).toHaveLength(4);
  });
});
