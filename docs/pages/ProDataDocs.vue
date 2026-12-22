<script setup lang="ts">
import { ref } from 'vue';
import { toast, type AnchorItem, type CalendarEvent } from 'fei-ui';
import DemoBox from '../components/DemoBox.vue';
import ApiTable from '../components/ApiTable.vue';

defineProps<{
  slug: string;
}>();

const selectedCalDate = ref('2026-12-10');
const countdownTarget = ref(Date.now() + 3600 * 1000 * 2);

const sampleSvg =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="420" height="240"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#7b61ff"/><stop offset="100%" stop-color="#338768"/></linearGradient></defs><rect width="420" height="240" rx="14" fill="url(#g)"/><text x="210" y="128" font-size="22" font-family="sans-serif" fill="#fff" text-anchor="middle">Fei UI Preview</text></svg>'
  );

const calEvents: CalendarEvent[] = [
  { date: '2026-12-10', title: 'v0.3.0 发版', tone: 'accent' },
  { date: '2026-12-14', title: '灰度巡检', tone: 'info' },
  { date: '2026-12-18', title: '数据库切换', tone: 'warn' },
];

const anchorItems: AnchorItem[] = [
  { href: '#sec-overview', title: '架构概览' },
  {
    href: '#sec-deploy',
    title: '发布流程',
    children: [{ href: '#sec-rollback', title: '回滚策略' }],
  },
  { href: '#sec-audit', title: '审计规范' },
];

const imageCode = `<FImage :src="sampleSvg" width="220px" height="130px" alt="示例预览图" />`;
const carouselCode = `<FCarousel autoplay height="160px">
  <FCarouselItem><div class="slide">Slide 1 · 统一令牌</div></FCarouselItem>
  <FCarouselItem><div class="slide">Slide 2 · 紫灰美学</div></FCarouselItem>
  <FCarouselItem><div class="slide">Slide 3 · 研发工作台</div></FCarouselItem>
</FCarousel>`;
const watermarkCode = `<FWatermark :content="['Fei UI', 'clorious · internal']">
  <FCard title="敏感配置面板">此处内容受 SVG 防泄密水印保护。</FCard>
</FWatermark>`;
const anchorCode = `<FAnchor :items="anchorItems" />`;
const statisticCode = `<FSpace size="lg" wrap>
  <FStatistic title="累计部署" :value="12840" suffix="次" tone="accent" />
  <FStatistic title="平均耗时" :value="18.42" :precision="2" suffix="s" tone="success" />
  <FStatistic title="窗口期倒计时" :countdown="countdownTarget" tone="warn" />
</FSpace>`;
const calendarCode = `<FCalendar v-model="selectedCalDate" :events="calEvents" @select="(d) => toast.info('选择日期 ' + d)" />`;

const imageProps = [
  { name: 'src / alt', desc: '图片地址与描述', type: 'string', default: '—' },
  { name: 'fit', desc: 'object-fit 模式', type: "'cover' | 'contain' | 'fill' | 'none'", default: "'cover'" },
  { name: 'preview', desc: '是否支持点击打开灯箱放大/旋转预览', type: 'boolean', default: 'true' },
];

const carouselProps = [
  { name: 'modelValue', desc: '当前幻灯片索引', type: 'number', default: '0' },
  { name: 'autoplay / interval', desc: '是否自动切换与切换毫秒间隔', type: 'boolean / number', default: 'false / 4000' },
  { name: 'arrows / dots', desc: '是否显示切换箭头与指示点', type: 'boolean', default: 'true' },
];

const watermarkProps = [
  { name: 'content', desc: '单行或多行水印文字', type: 'string | string[]', default: '必填' },
  { name: 'rotate / opacity', desc: '倾斜角度与透明度', type: 'number', default: '-22 / 0.14' },
  { name: 'gap', desc: '水平/垂直平铺间距', type: '[number, number]', default: '[96, 72]' },
];

const anchorProps = [
  { name: 'items', desc: '锚点目录树配置', type: 'AnchorItem[]', default: '必填' },
  { name: 'offsetTop', desc: '滚动激活触发偏移像素', type: 'number', default: '80' },
];

const statisticProps = [
  { name: 'title / value', desc: '标题与数值', type: 'string / number | string', default: '—' },
  { name: 'precision', desc: '小数精度', type: 'number', default: '—' },
  { name: 'countdown', desc: '目标时间戳（毫秒），启用倒计时模式', type: 'number', default: '—' },
];

const calendarProps = [
  { name: 'modelValue', desc: '当前选中日期 YYYY-MM-DD', type: 'string', default: '—' },
  { name: 'events', desc: '日历格内展示的事件列表', type: 'CalendarEvent[]', default: '[]' },
];
</script>

<template>
  <div v-if="slug === 'image'">
    <FPageHeader title="FImage 图片与灯箱" subtitle="点击图片可呼出全屏预览灯箱，支持放大、缩小与 90° 旋转。" />
    <DemoBox title="点击预览与失败占位" :code="imageCode">
      <FSpace size="lg" wrap>
        <FImage :src="sampleSvg" width="220px" height="130px" alt="示例预览图" />
        <FImage src="/missing-image.png" width="160px" height="130px" :preview="false" />
      </FSpace>
    </DemoBox>
    <ApiTable title="FImage Props" :rows="imageProps" />
  </div>

  <div v-else-if="slug === 'carousel'">
    <FPageHeader title="FCarousel 轮播走马灯" subtitle="支持悬停暂停自动轮播、左右箭头与底部指示条。" />
    <DemoBox title="三屏轮播" :code="carouselCode">
      <FCarousel autoplay height="160px">
        <FCarouselItem>
          <div style="height: 100%; display: flex; align-items: center; justify-content: center; background: var(--fei-accent-soft); color: var(--fei-accent); font-size: 16px; font-weight: 600">
            Slide 1 · 统一设计令牌
          </div>
        </FCarouselItem>
        <FCarouselItem>
          <div style="height: 100%; display: flex; align-items: center; justify-content: center; background: var(--fei-soft); font-size: 16px; font-weight: 600">
            Slide 2 · 紫灰极简美学
          </div>
        </FCarouselItem>
        <FCarouselItem>
          <div style="height: 100%; display: flex; align-items: center; justify-content: center; background: var(--fei-stage); font-size: 16px; font-weight: 600">
            Slide 3 · 研发工作台组件库
          </div>
        </FCarouselItem>
      </FCarousel>
    </DemoBox>
    <ApiTable title="FCarousel Props" :rows="carouselProps" />
  </div>

  <div v-else-if="slug === 'watermark'">
    <FPageHeader title="FWatermark 防泄密水印" subtitle="基于 SVG Data URI 的轻量平铺水印，随浅/深模式自动适配。" />
    <DemoBox title="多行用户信息水印" :code="watermarkCode" canvas>
      <FWatermark :content="['Fei UI', 'clorious · internal']">
        <FCard title="生产密钥与审计面板">
          此容器上方叠加了不可穿透点击的 SVG 平铺水印层，适合敏感信息页防截屏追溯。
        </FCard>
      </FWatermark>
    </DemoBox>
    <ApiTable title="FWatermark Props" :rows="watermarkProps" />
  </div>

  <div v-else-if="slug === 'anchor'">
    <FPageHeader title="FAnchor 锚点目录" subtitle="监听页面滚动位置并自动同步目录高亮状态。" />
    <DemoBox title="两级目录锚点" :code="anchorCode">
      <div style="max-width: 240px">
        <FAnchor :items="anchorItems" @change="(h) => toast.info(`跳转到 ${h}`)" />
      </div>
    </DemoBox>
    <ApiTable title="FAnchor Props" :rows="anchorProps" />
  </div>

  <div v-else-if="slug === 'statistic'">
    <FPageHeader title="FStatistic 统计数值与倒计时" subtitle="自动千分位格式化数字，并内置精确到秒的倒计时能力。" />
    <DemoBox title="千分位、精度与倒计时" :code="statisticCode">
      <FSpace size="lg" wrap>
        <FStatistic title="累计部署" :value="12840" suffix="次" tone="accent" />
        <FStatistic title="平均耗时" :value="18.42" :precision="2" suffix="s" tone="success" />
        <FStatistic title="窗口期倒计时" :countdown="countdownTarget" tone="warn" />
      </FSpace>
    </DemoBox>
    <ApiTable title="FStatistic Props" :rows="statisticProps" />
  </div>

  <div v-else-if="slug === 'calendar'">
    <FPageHeader title="FCalendar 排期日历" subtitle="全幅月度排期日历，支持每日多事件徽章展示。" />
    <DemoBox title="发布排期视图" :code="calendarCode" canvas>
      <FCalendar
        v-model="selectedCalDate"
        :events="calEvents"
        @select="(d) => toast.info(`点击日期：${d}`)"
      />
    </DemoBox>
    <ApiTable title="FCalendar Props" :rows="calendarProps" />
  </div>
</template>
