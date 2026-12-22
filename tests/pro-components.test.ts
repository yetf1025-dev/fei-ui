import { nextTick, reactive, ref } from 'vue';
import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  FAnchor,
  FAutoComplete,
  FCalendar,
  FCarousel,
  FCarouselItem,
  FCascader,
  FColorPicker,
  FCommandPalette,
  FConfigProvider,
  FDatePicker,
  FDiffViewer,
  FForm,
  FFormItem,
  FImage,
  FInput,
  FLogViewer,
  FMarkdown,
  FPermissionMatrix,
  FRate,
  FSelect,
  FStatistic,
  FTable,
  FTimePicker,
  FTransfer,
  FTreeSelect,
  FWatermark,
  setBrandColor,
  setLocale,
  setPreset,
  type FormRule,
  type PermissionGroup,
} from '../src/index';
import FeiUIResolver from '../src/resolver';

afterEach(() => {
  setLocale('zh-CN');
  setPreset('purple');
  setBrandColor(null);
  document.body.innerHTML = '';
});

describe('FForm Validation Engine', () => {
  it('validates sync, regex, async rules and resets fields cleanly', async () => {
    const model = reactive({ name: '', code: 'bad!' });
    const rules: Record<string, FormRule[]> = {
      name: [{ required: true, message: 'Name required' }],
      code: [
        { pattern: /^[a-z]+$/, message: 'Lowercase only' },
        {
          validator: async (v) => (v === 'forbidden' ? 'Not allowed' : true),
        },
      ],
    };

    const formRef = ref<{ validate: () => Promise<boolean>; resetFields: () => void } | null>(null);
    const wrapper = mount({
      components: { FForm, FFormItem, FInput },
      setup() {
        return { model, rules, formRef };
      },
      template: `
        <FForm ref="formRef" :model="model" :rules="rules">
          <FFormItem label="Name" prop="name"><FInput v-model="model.name" /></FFormItem>
          <FFormItem label="Code" prop="code"><FInput v-model="model.code" /></FFormItem>
        </FForm>
      `,
    });

    const valid1 = await formRef.value!.validate();
    expect(valid1).toBe(false);
    await nextTick();
    expect(wrapper.text()).toContain('Name required');
    expect(wrapper.text()).toContain('Lowercase only');

    model.name = 'cluster';
    model.code = 'forbidden';
    const valid2 = await formRef.value!.validate();
    expect(valid2).toBe(false);
    await nextTick();
    expect(wrapper.text()).toContain('Not allowed');

    model.code = 'ok';
    const valid3 = await formRef.value!.validate();
    expect(valid3).toBe(true);

    formRef.value!.resetFields();
    await nextTick();
    expect(model.name).toBe('');
    expect(model.code).toBe('bad!');
  });
});

describe('FTable Deep Upgrades', () => {
  it('supports fixed columns, filters, expandable rows, and tree-table children', async () => {
    const data = [
      {
        id: '1',
        name: 'Alpha',
        env: 'prod',
        detail: 'Alpha detail',
        children: [{ id: '1-1', name: 'Alpha Child', env: 'prod', detail: 'Child detail' }],
      },
      { id: '2', name: 'Beta', env: 'dev', detail: 'Beta detail' },
    ];
    const wrapper = mount(FTable, {
      props: {
        expandable: true,
        childrenKey: 'children',
        maxHeight: '200px',
        columns: [
          { key: 'name', title: 'Name', fixed: 'left' },
          {
            key: 'env',
            title: 'Env',
            filters: [
              { label: 'Prod', value: 'prod' },
              { label: 'Dev', value: 'dev' },
            ],
          },
        ],
        data,
      },
      slots: {
        expand: ({ row }: { row: Record<string, any> }) => `Expanded: ${row.detail}`,
      },
    });

    expect(wrapper.find('.is-sticky-head').exists()).toBe(true);
    expect(wrapper.find('th.is-fixed-left').exists()).toBe(true);

    // Expand row 1 (also expands tree child)
    await wrapper.find('.f-table__expand-btn').trigger('click');
    expect(wrapper.text()).toContain('Expanded: Alpha detail');
    expect(wrapper.text()).toContain('Alpha Child');

    // Filter column
    await wrapper.find('.f-table__filter-btn').trigger('click');
    const filterBoxes = wrapper.findAll('thead input[type="checkbox"]');
    await filterBoxes[0].setValue(true); // prod only
    expect(wrapper.text()).not.toContain('Beta');
  });
});

describe('Standard Components Expansion', () => {
  it('FCascader, FTimePicker, FDatePicker shortcuts/time, FTreeSelect, FTransfer, FAutoComplete, FRate, FColorPicker', async () => {
    const casVal = ref<(string | number)[]>([]);
    const cas = mount(FCascader, {
      props: {
        modelValue: casVal.value,
        options: [{ label: 'P1', value: 'p1', children: [{ label: 'C1', value: 'c1' }] }],
        'onUpdate:modelValue': (v: (string | number)[]) => {
          casVal.value = v;
        },
      },
    });
    await cas.find('.f-select__trigger').trigger('click');
    const casOpts = Array.from(document.body.querySelectorAll('.f-cascader__col .f-select__option')) as HTMLElement[];
    casOpts[0].click();
    await nextTick();
    const casOpts2 = Array.from(document.body.querySelectorAll('.f-cascader__col'))[1].querySelectorAll('.f-select__option');
    (casOpts2[0] as HTMLElement).click();
    await nextTick();
    expect(casVal.value).toEqual(['p1', 'c1']);
    cas.unmount();

    const tp = mount(FTimePicker, { props: { modelValue: '09:15', showSeconds: true } });
    await tp.find('.f-select__trigger').trigger('click');
    const timeCells = Array.from(document.body.querySelectorAll('.f-timepicker__cell')) as HTMLElement[];
    timeCells[10].click();
    await nextTick();
    expect(tp.emitted('update:modelValue')?.[0]).toEqual(['10:15:00']);
    tp.unmount();

    const dp = mount(FDatePicker, {
      props: {
        modelValue: '2026-12-10 10:00',
        showTime: true,
        shortcuts: [{ label: 'Preset', value: () => '2026-12-01' }],
      },
    });
    await dp.find('.f-select__trigger').trigger('click');
    (document.body.querySelector('.f-datepicker__shortcut-btn') as HTMLElement)?.click();
    await nextTick();
    expect(dp.emitted('update:modelValue')?.[0]).toEqual(['2026-12-01']);
    dp.unmount();

    const ts = mount(FTreeSelect, {
      props: {
        data: [{ key: 'n1', label: 'Node 1' }],
      },
    });
    await ts.find('.f-select__trigger').trigger('click');
    (document.body.querySelector('.f-tree__row') as HTMLElement)?.click();
    await nextTick();
    expect(ts.emitted('update:modelValue')?.[0]).toEqual(['n1']);
    ts.unmount();

    const tr = mount(FTransfer, {
      props: {
        modelValue: [],
        data: [
          { key: '1', label: 'Item 1' },
          { key: '2', label: 'Item 2' },
        ],
      },
    });
    await tr.find('.f-transfer__item input[type="checkbox"]').setValue(true);
    await tr.findAll('.f-transfer__ops button')[0].trigger('click');
    expect(tr.emitted('update:modelValue')?.[0]).toEqual([['1']]);

    const ac = mount(FAutoComplete, {
      props: {
        modelValue: 'hi @de',
        trigger: '@',
        options: [{ label: 'Deploy', value: 'deploy' }],
      },
    });
    await ac.find('input').trigger('input');
    (document.body.querySelector('.f-select__option') as HTMLElement)?.click();
    await nextTick();
    expect(ac.emitted('update:modelValue')?.at(-1)).toEqual(['hi @deploy ']);
    ac.unmount();

    const rate = mount(FRate, { props: { modelValue: 0, showText: true } });
    await rate.findAll('.f-rate__star')[3].trigger('click');
    expect(rate.emitted('update:modelValue')?.[0]).toEqual([4]);

    const cp = mount(FColorPicker, { props: { modelValue: '#7b61ff' } });
    await cp.find('.f-color-trigger').trigger('click');
    (document.body.querySelectorAll('.f-color-dot')[1] as HTMLElement)?.click();
    await nextTick();
    expect(cp.emitted('update:modelValue')?.[0]).toEqual(['#2d8cf0']);
    cp.unmount();
  });

  it('FImage lightbox, FCarousel, FWatermark, FAnchor, FStatistic, and FCalendar render properly', async () => {
    const img = mount(FImage, { props: { src: 'https://example.com/a.png', alt: 'Demo' } });
    await img.find('.f-image').trigger('click');
    expect(document.body.querySelector('.f-image-preview')).not.toBeNull();
    img.unmount();

    const car = mount({
      components: { FCarousel, FCarouselItem },
      template: '<FCarousel><FCarouselItem>S1</FCarouselItem><FCarouselItem>S2</FCarouselItem></FCarousel>',
    });
    await nextTick();
    await car.find('.f-carousel__arrow--next').trigger('click');
    expect(car.find('.f-carousel__track').attributes('style')).toContain('-100%');

    const wm = mount(FWatermark, { props: { content: 'SECRET' }, slots: { default: '<p>Data</p>' } });
    expect(wm.find('.f-watermark__layer').attributes('style')).toContain('data:image/svg+xml');

    const anc = mount(FAnchor, { props: { items: [{ href: '#a', title: 'Part A' }] } });
    expect(anc.text()).toContain('Part A');

    vi.useFakeTimers();
    const stat = mount(FStatistic, { props: { value: 1234.5, precision: 2 } });
    expect(stat.text()).toContain('1,234.50');
    const cd = mount(FStatistic, { props: { countdown: Date.now() + 1000 } });
    vi.advanceTimersByTime(1100);
    await nextTick();
    expect(cd.emitted('finish')).toHaveLength(1);
    vi.useRealTimers();

    const cal = mount(FCalendar, {
      props: { modelValue: '2026-12-10', events: [{ date: '2026-12-10', title: 'Release' }] },
    });
    expect(cal.text()).toContain('Release');
    await cal.find('[data-date="2026-12-15"]').trigger('click');
    expect(cal.emitted('update:modelValue')?.[0]).toEqual(['2026-12-15']);
  });
});

describe('Workbench Pro Components, Multi-Theme, i18n & Resolver', () => {
  it('FLogViewer parses ANSI safely and filters lines', async () => {
    const lv = mount(FLogViewer, {
      props: { logs: ['\x1b[32mOK\x1b[0m build', '\x1b[31mERR\x1b[0m fail <script>alert(1)</script>'] },
    });
    expect(lv.find('.f-ansi-green').text()).toBe('OK');
    expect(lv.find('script').exists()).toBe(false);
    await lv.find('.f-log-viewer__head input').setValue('ERR');
    expect(lv.findAll('.f-log-viewer__line')).toHaveLength(1);
  });

  it('FDiffViewer computes diff stats and switches between split/unified', async () => {
    const dv = mount(FDiffViewer, {
      props: { oldText: 'a\nb', newText: 'a\nc\nd' },
    });
    expect(dv.text()).toContain('+2');
    expect(dv.text()).toContain('-1');
    await dv.findAll('.f-radio-seg__btn')[1].trigger('click');
    expect(dv.find('.f-diff-viewer__row--add').exists()).toBe(true);
  });

  it('FPermissionMatrix supports tri-state group toggle', async () => {
    const groups: PermissionGroup[] = [
      {
        key: 'g1',
        title: 'Runs',
        actions: [
          { key: 'r:1', label: 'Read' },
          { key: 'r:2', label: 'Write' },
        ],
      },
    ];
    const selected = ref<string[]>(['r:1']);
    const pm = mount(FPermissionMatrix, {
      props: {
        groups,
        modelValue: selected.value,
        'onUpdate:modelValue': (v: string[]) => {
          selected.value = v;
        },
      },
    });
    const groupBox = pm.find('.f-perm-card__head input[type="checkbox"]').element as HTMLInputElement;
    expect(groupBox.indeterminate).toBe(true);
    await pm.find('.f-perm-card__head input[type="checkbox"]').setValue(true);
    expect(selected.value).toEqual(['r:1', 'r:2']);
  });

  it('FMarkdown renders headings/tables and strips unsafe links', () => {
    const md = mount(FMarkdown, {
      props: {
        content: '# Title\n\n[Click](javascript:alert(1))\n\n| A | B |\n| --- | --- |\n| 1 | 2 |',
      },
    });
    expect(md.find('h1').text()).toBe('Title');
    expect(md.find('a').attributes('href')).toBe('#');
    expect(md.find('table').exists()).toBe(true);
  });

  it('FCommandPalette filters items and invokes action on click', async () => {
    const spy = vi.fn();
    const cp = mount(FCommandPalette, {
      props: {
        open: true,
        items: [
          { id: '1', title: 'Deploy', group: 'Nav', action: spy },
          { id: '2', title: 'Logs', group: 'Nav' },
        ],
      },
    });
    await nextTick();
    const input = document.body.querySelector('.f-cmd__input') as HTMLInputElement;
    input.value = 'dep';
    input.dispatchEvent(new Event('input'));
    await nextTick();
    const items = Array.from(document.body.querySelectorAll('.f-cmd__item')) as HTMLElement[];
    expect(items).toHaveLength(1);
    items[0].click();
    await nextTick();
    expect(spy).toHaveBeenCalledTimes(1);
    cp.unmount();
  });

  it('supports multi-theme presets, brand color, FConfigProvider i18n, and FeiUIResolver', () => {
    setPreset('blue');
    expect(document.documentElement.getAttribute('data-preset')).toBe('blue');
    setBrandColor('#123456');
    expect(document.documentElement.style.getPropertyValue('--fei-accent')).toBe('#123456');

    const wrapped = mount({
      components: { FConfigProvider, FSelect },
      template: '<FConfigProvider locale="en-US"><FSelect :options="[]" /></FConfigProvider>',
    });
    expect(wrapped.text()).toContain('Select...');

    const resolver = FeiUIResolver();
    expect(resolver.resolve('FButton')).toEqual({
      name: 'FButton',
      from: 'fei-ui',
      sideEffects: 'fei-ui/style.css',
    });
    expect(resolver.resolve('OtherComp')).toBeUndefined();
  });
});
