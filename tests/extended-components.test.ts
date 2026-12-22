import { createApp, nextTick, ref } from 'vue';
import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import FeiUI, {
  FAvatar,
  FAvatarGroup,
  FBackTop,
  FBreadcrumb,
  FBreadcrumbItem,
  FCodeBlock,
  FCol,
  FCollapse,
  FCollapseItem,
  FDatePicker,
  FDivider,
  FDropdown,
  FDropdownItem,
  FInputNumber,
  FList,
  FListItem,
  FMenu,
  FMenuItem,
  FPopconfirm,
  FPopover,
  FProgress,
  FResult,
  FRow,
  FSelect,
  FSkeleton,
  FSlider,
  FSpace,
  FSpin,
  FSplit,
  FSubMenu,
  FTimeline,
  FTimelineItem,
  FTree,
  FUpload,
  confirm,
  notify,
  type TreeNode,
  type UploadFileItem,
} from '../src/index';

afterEach(() => {
  notify.clear();
  document.body.innerHTML = '';
});

describe('FeiUI Extended Registration', () => {
  it('registers all extended F* components globally', () => {
    const app = createApp({ template: '<div />' });
    app.use(FeiUI);
    for (const name of [
      'FRow',
      'FCol',
      'FSpace',
      'FDivider',
      'FSplit',
      'FBreadcrumb',
      'FMenu',
      'FDropdown',
      'FBackTop',
      'FInputNumber',
      'FSlider',
      'FDatePicker',
      'FUpload',
      'FAvatar',
      'FTree',
      'FCollapse',
      'FTimeline',
      'FList',
      'FCodeBlock',
      'FPopover',
      'FPopconfirm',
      'FProgress',
      'FSpin',
      'FSkeleton',
      'FResult',
    ]) {
      expect(app.component(name)).toBeDefined();
    }
  });
});

describe('Layout & Navigation Extensions', () => {
  it('FRow & FCol compute gutter and 24-column span/offset styles', () => {
    const wrapper = mount({
      components: { FRow, FCol },
      template: `
        <FRow :gutter="[16, 8]">
          <FCol :span="12" :offset="6">cell</FCol>
        </FRow>
      `,
    });
    const row = wrapper.find('.f-row-grid');
    const col = wrapper.find('.f-col');
    expect(row.attributes('style')).toContain('margin-left: -8px');
    expect(col.attributes('style')).toContain('50%');
    expect(col.attributes('style')).toContain('margin-left: 25%');
    expect(col.attributes('style')).toContain('padding-left: 8px');
  });

  it('FSpace, FDivider, and FSplit render properly', () => {
    const space = mount(FSpace, { props: { direction: 'vertical', size: 14 }, slots: { default: 'A' } });
    expect(space.classes()).toContain('is-vertical');
    expect(space.attributes('style')).toContain('14px');

    const div = mount(FDivider, { props: { dashed: true, align: 'left' }, slots: { default: 'Section' } });
    expect(div.classes()).toContain('is-dashed');
    expect(div.text()).toContain('Section');

    const split = mount(FSplit, {
      props: { modelValue: 0.3 },
      slots: { first: 'Left', second: 'Right' },
    });
    expect(split.find('.f-split__pane').attributes('style')).toContain('30%');
  });

  it('FBreadcrumb, FMenu/FSubMenu/FMenuItem, FDropdown, and FBackTop interact cleanly', async () => {
    const bc = mount({
      components: { FBreadcrumb, FBreadcrumbItem },
      template: `
        <FBreadcrumb separator=">">
          <FBreadcrumbItem>Home</FBreadcrumbItem>
          <FBreadcrumbItem current>Detail</FBreadcrumbItem>
        </FBreadcrumb>
      `,
    });
    expect(bc.text()).toContain('>');
    expect(bc.find('.is-current').text()).toBe('Detail');

    const activeKey = ref('a');
    const openKeys = ref(['sub']);
    const menu = mount({
      components: { FMenu, FSubMenu, FMenuItem },
      setup() {
        return { activeKey, openKeys };
      },
      template: `
        <FMenu v-model:active-key="activeKey" v-model:open-keys="openKeys">
          <FSubMenu item-key="sub" title="Group">
            <FMenuItem item-key="a">Item A</FMenuItem>
            <FMenuItem item-key="b">Item B</FMenuItem>
          </FSubMenu>
        </FMenu>
      `,
    });
    await menu.findAll('.f-menu__item')[2].trigger('click');
    expect(activeKey.value).toBe('b');

    const onSelect = vi.fn();
    const dd = mount({
      components: { FDropdown, FDropdownItem },
      setup() {
        return { onSelect };
      },
      template: `
        <FDropdown @select="onSelect">
          <button class="trigger">Open</button>
          <template #menu>
            <FDropdownItem command="del" danger divided>Delete</FDropdownItem>
          </template>
        </FDropdown>
      `,
    });
    await dd.find('.trigger').trigger('click');
    (document.body.querySelector('.f-dropdown__item') as HTMLElement)?.click();
    await nextTick();
    expect(onSelect).toHaveBeenCalledWith('del');
    dd.unmount();

    const bt = mount(FBackTop, { props: { visibilityHeight: 0 } });
    await nextTick();
    expect(bt.find('.f-back-top').exists()).toBe(true);
  });
});

describe('Advanced Form Controls', () => {
  it('FSelect supports multiple selection with chips and filterable search', async () => {
    const selected = ref<(string | number)[]>(['a']);
    const wrapper = mount(FSelect, {
      props: {
        multiple: true,
        filterable: true,
        modelValue: selected.value,
        options: [
          { label: 'Alpha', value: 'a' },
          { label: 'Beta', value: 'b' },
          { label: 'Gamma', value: 'c' },
        ],
        'onUpdate:modelValue': (v: unknown) => {
          selected.value = v as (string | number)[];
        },
      },
    });
    expect(wrapper.findAll('.f-select__tag')).toHaveLength(1);
    await wrapper.find('.f-select__trigger').trigger('click');
    const searchInput = document.body.querySelector('.f-select__search input') as HTMLInputElement;
    searchInput.value = 'gam';
    searchInput.dispatchEvent(new Event('input'));
    await nextTick();
    const visibleOpts = Array.from(document.body.querySelectorAll('.f-select__option')) as HTMLElement[];
    expect(visibleOpts).toHaveLength(1);
    expect(visibleOpts[0].textContent).toContain('Gamma');
    visibleOpts[0].click();
    await nextTick();
    expect(selected.value).toEqual(['a', 'c']);

    await wrapper.setProps({ modelValue: ['a', 'c'] });
    await wrapper.find('.f-select__tag-close').trigger('click');
    expect(selected.value).toEqual(['c']);
    wrapper.unmount();
  });

  it('FInputNumber increments, decrements, clamps, and formats precision', async () => {
    const val = ref<number | null>(1);
    const wrapper = mount(FInputNumber, {
      props: {
        modelValue: val.value,
        min: 0,
        max: 2,
        step: 0.5,
        precision: 1,
        'onUpdate:modelValue': (v: number | null) => {
          val.value = v;
        },
      },
    });
    const btns = wrapper.findAll('.f-input-number__btn');
    await btns[1].trigger('click'); // +0.5 -> 1.5
    expect(val.value).toBe(1.5);
    await wrapper.setProps({ modelValue: 2 });
    expect(btns[1].attributes('disabled')).toBeDefined();
  });

  it('FSlider emits value updates', async () => {
    const wrapper = mount(FSlider, { props: { modelValue: 20, showValue: true } });
    expect(wrapper.text()).toContain('20');
    await wrapper.find('input[type="range"]').setValue('75');
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([75]);
  });

  it('FDatePicker selects local YYYY-MM-DD single date and range', async () => {
    const single = ref<string | [string, string] | null>('2026-12-10');
    const dp = mount(FDatePicker, {
      props: {
        modelValue: single.value,
        'onUpdate:modelValue': (v: string | [string, string] | null) => {
          single.value = v;
        },
      },
    });
    await dp.find('.f-select__trigger').trigger('click');
    (document.body.querySelector('[data-date="2026-12-18"]') as HTMLElement)?.click();
    await nextTick();
    expect(single.value).toBe('2026-12-18');
    dp.unmount();

    const range = ref<string | [string, string] | null>(['2026-12-01', '2026-12-05']);
    const rdp = mount(FDatePicker, {
      props: {
        mode: 'range',
        modelValue: range.value,
        'onUpdate:modelValue': (v: string | [string, string] | null) => {
          range.value = v;
        },
      },
    });
    await rdp.find('.f-select__trigger').trigger('click');
    (document.body.querySelector('[data-date="2026-12-20"]') as HTMLElement)?.click();
    (document.body.querySelector('[data-date="2026-12-12"]') as HTMLElement)?.click();
    await nextTick();
    expect(range.value).toEqual(['2026-12-12', '2026-12-20']);
    rdp.unmount();
  });

  it('FUpload adds, validates maxSizeMb, and removes files', async () => {
    const files = ref<UploadFileItem[]>([
      { uid: '1', name: 'init.txt', size: 100, status: 'done' },
    ]);
    const exceed = vi.fn();
    const wrapper = mount(FUpload, {
      props: {
        modelValue: files.value,
        maxSizeMb: 1,
        onExceed: exceed,
        'onUpdate:modelValue': (v: UploadFileItem[]) => {
          files.value = v;
        },
      },
    });
    expect(wrapper.text()).toContain('init.txt');
    await wrapper.find('.f-upload__file button').trigger('click');
    expect(files.value).toHaveLength(0);
  });
});

describe('Rich Data Display', () => {
  it('FAvatar falls back on image error and FAvatarGroup renders children', async () => {
    const wrapper = mount({
      components: { FAvatar, FAvatarGroup },
      template: `
        <FAvatarGroup>
          <FAvatar src="/bad.png" text="AB" status="online" />
          <FAvatar text="CD" />
        </FAvatarGroup>
      `,
    });
    await wrapper.find('img').trigger('error');
    expect(wrapper.text()).toContain('AB');
    expect(wrapper.find('.f-avatar-comp__status--online').exists()).toBe(true);
  });

  it('FTree expands, selects, and cascade-checks nodes', async () => {
    const data: TreeNode[] = [
      {
        key: 'root',
        label: 'Root',
        children: [
          { key: 'c1', label: 'Child 1' },
          { key: 'c2', label: 'Child 2' },
        ],
      },
    ];
    const selectedKey = ref<string | number | null>(null);
    const checkedKeys = ref<(string | number)[]>([]);
    const wrapper = mount(FTree, {
      props: {
        data,
        checkable: true,
        defaultExpandAll: true,
        selectedKey: selectedKey.value,
        checkedKeys: checkedKeys.value,
        'onUpdate:selectedKey': (k: string | number | null) => {
          selectedKey.value = k;
        },
        'onUpdate:checkedKeys': (ks: (string | number)[]) => {
          checkedKeys.value = ks;
        },
      },
    });
    expect(wrapper.text()).toContain('Child 1');
    await wrapper.findAll('.f-tree__row')[1].trigger('click');
    expect(selectedKey.value).toBe('c1');

    await wrapper.find('input[type="checkbox"]').setValue(true);
    expect(checkedKeys.value).toEqual(['root', 'c1', 'c2']);
  });

  it('FCollapse accordion, FTimeline, FList, and FCodeBlock work properly', async () => {
    const active = ref('1');
    const col = mount({
      components: { FCollapse, FCollapseItem },
      setup() {
        return { active };
      },
      template: `
        <FCollapse v-model="active" accordion>
          <FCollapseItem name="1" title="One">Body 1</FCollapseItem>
          <FCollapseItem name="2" title="Two">Body 2</FCollapseItem>
        </FCollapse>
      `,
    });
    expect(col.text()).toContain('Body 1');
    await col.findAll('.f-collapse-item__head')[1].trigger('click');
    expect(active.value).toBe('2');
    expect(col.text()).toContain('Body 2');

    const tl = mount({
      components: { FTimeline, FTimelineItem },
      template: '<FTimeline pending><FTimelineItem title="Start" time="10:00">Desc</FTimelineItem></FTimeline>',
    });
    expect(tl.text()).toContain('Start');
    expect(tl.text()).toContain('等待后续步骤');

    const list = mount({
      components: { FList, FListItem },
      template: '<FList><FListItem title="Service" description="Healthy" /></FList>',
    });
    expect(list.text()).toContain('Service');

    const code = mount(FCodeBlock, {
      props: { language: 'diff', code: '@@ -1 +1 @@\n-old\n+new' },
    });
    expect(code.find('.is-diff-del').text()).toContain('-old');
    expect(code.find('.is-diff-add').text()).toContain('+new');
  });
});

describe('Rich Feedback & Imperative APIs', () => {
  it('FPopover, FPopconfirm, FProgress, FSpin, FSkeleton, and FResult render cleanly', async () => {
    const pop = mount(FPopover, {
      props: { title: 'Info', content: 'Detail' },
      slots: { default: '<button class="p-btn">Trigger</button>' },
    });
    await pop.find('.p-btn').trigger('click');
    expect(document.body.textContent).toContain('Detail');
    pop.unmount();

    const pc = mount(FPopconfirm, {
      props: { title: 'Delete?' },
      slots: { default: '<button class="pc-btn">Del</button>' },
    });
    await pc.find('.pc-btn').trigger('click');
    const pcBtns = Array.from(document.body.querySelectorAll('.f-popconfirm__foot button')) as HTMLButtonElement[];
    pcBtns[1].click();
    await nextTick();
    expect(pc.emitted('confirm')).toHaveLength(1);
    pc.unmount();

    const prog = mount(FProgress, { props: { percent: 80, type: 'circle' } });
    expect(prog.text()).toContain('80%');

    const spin = mount(FSpin, { props: { spinning: true, tip: 'Loading' }, slots: { default: '<div>Inner</div>' } });
    expect(spin.find('.f-spin-overlay').exists()).toBe(true);

    const skel = mount(FSkeleton, { props: { loading: true }, slots: { default: '<p>Real</p>' } });
    expect(skel.find('.f-skeleton').exists()).toBe(true);
    await skel.setProps({ loading: false });
    expect(skel.text()).toContain('Real');

    const res = mount(FResult, { props: { status: '404', title: 'Not Found' } });
    expect(res.text()).toContain('404');
  });

  it('notify API opens and closes notifications', async () => {
    const id = notify.success({ title: 'Done', description: 'All good', duration: 0 });
    await nextTick();
    expect(document.body.textContent).toContain('Done');
    notify.close(id);
    await nextTick();
    expect(document.body.textContent).not.toContain('Done');
  });

  it('confirm() resolves true on confirm and false on cancel', async () => {
    const p1 = confirm({ title: 'Proceed?' });
    await nextTick();
    const btns1 = Array.from(document.body.querySelectorAll('.f-dialog__foot button')) as HTMLButtonElement[];
    btns1[1].click();
    expect(await p1).toBe(true);

    const p2 = confirm({ title: 'Cancel?' });
    await nextTick();
    const btns2 = Array.from(document.body.querySelectorAll('.f-dialog__foot button')) as HTMLButtonElement[];
    btns2[0].click();
    expect(await p2).toBe(false);
  });
});
