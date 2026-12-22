<script setup lang="ts">
import { ref } from 'vue';
import { notify, toast } from 'fei-ui';
import DemoBox from '../components/DemoBox.vue';
import ApiTable from '../components/ApiTable.vue';

defineProps<{
  slug: string;
}>();

const pct = ref(68);
const spinning = ref(true);
const skeletonLoading = ref(true);

const popoverCode = `<FPopover title="节点详情" content="CPU 24% · 内存 4.2 / 16 GB">
  <FButton>点击查看详情</FButton>
</FPopover>`;

const popconfirmCode = `<FPopconfirm title="确认回滚到上一版本？" description="将中断当前正在执行的构建。" @confirm="toast.success('已触发回滚')">
  <FButton variant="danger">回滚版本</FButton>
</FPopconfirm>`;

const progressCode = `<FProgress :percent="pct" striped />
<FProgress :percent="100" tone="success" />
<FProgress type="circle" :percent="pct" />`;

const spinCode = `<FSpin :spinning="spinning" tip="正在拉取镜像...">
  <FCard title="构建状态面板">面板内容区域</FCard>
</FSpin>`;

const skeletonCode = `<FSkeleton :loading="skeletonLoading" avatar :rows="3">
  <FCard title="加载完成">真实业务内容已就绪</FCard>
</FSkeleton>`;

const notifyCode = `<FButton variant="primary" @click="notify.success({ title: '部署成功', description: 'prod 环境 4 个实例均已通过健康检查。' })">
  发送成功通知
</FButton>`;

const resultCode = `<FResult status="success" title="发布已完成" subtitle="版本号 v2.4.0 已全量上线至生产集群。">
  <template #extra>
    <FButton variant="primary">查看监控</FButton>
    <FButton>返回列表</FButton>
  </template>
</FResult>`;

const popoverProps = [
  { name: 'title / content', desc: '卡片标题与文本内容', type: 'string', default: '—' },
  { name: 'trigger', desc: '触发方式', type: "'click' | 'hover'", default: "'click'" },
  { name: 'placement', desc: '出现位置', type: "'top' | 'bottom' | 'left' | 'right'", default: "'top'" },
];

const popconfirmProps = [
  { name: 'title / description', desc: '确认提示主标题与补充描述', type: 'string', default: '—' },
  { name: 'confirmVariant', desc: '确认按钮样式', type: "'primary' | 'danger'", default: "'danger'" },
];

const progressProps = [
  { name: 'percent', desc: '百分比（0~100）', type: 'number', default: '必填' },
  { name: 'type', desc: '条形或环形', type: "'line' | 'circle'", default: "'line'" },
  { name: 'tone', desc: '进度条颜色语义', type: "'accent' | 'info' | 'success' | 'warn' | 'error'", default: "'accent'" },
  { name: 'striped', desc: '条形进度是否开启动态斜纹', type: 'boolean', default: 'false' },
];

const spinProps = [
  { name: 'spinning', desc: '是否显示加载中', type: 'boolean', default: 'true' },
  { name: 'size', desc: '尺寸', type: "'sm' | 'md' | 'lg'", default: "'md'" },
  { name: 'tip', desc: '提示文案', type: 'string', default: '—' },
];

const skeletonProps = [
  { name: 'loading', desc: '是否处于骨架占位态', type: 'boolean', default: 'true' },
  { name: 'rows', desc: '段落行数', type: 'number', default: '3' },
  { name: 'avatar / title', desc: '是否显示头像和标题骨架', type: 'boolean', default: 'false / true' },
];

const notifyMethods = [
  { name: 'notify.info / success / warn / error(opts)', desc: '弹出带标题与描述的系统通知', type: '{ title, description?, duration? }' },
  { name: 'notify.close(id) / notify.clear()', desc: '关闭指定或全部通知', type: 'void' },
];

const resultProps = [
  { name: 'status', desc: '状态或 HTTP 错误码', type: "'success' | 'error' | 'warn' | 'info' | '403' | '404'", default: "'info'" },
  { name: 'title / subtitle', desc: '主标题与辅助说明', type: 'string', default: '—' },
];
</script>

<template>
  <div v-if="slug === 'popover'">
    <FPageHeader title="FPopover 气泡卡片" subtitle="点击或悬停触发的富内容浮层卡片。" />
    <DemoBox title="点击与悬停气泡" :code="popoverCode">
      <FSpace>
        <FPopover title="节点详情" content="CPU 24% · 内存 4.2 / 16 GB · 运行正常">
          <FButton>点击查看详情</FButton>
        </FPopover>
        <FPopover trigger="hover" placement="right" title="快捷提示">
          <FButton variant="soft">悬停右侧弹出</FButton>
          <template #content>
            支持自定义 <code class="doc-code-inline">#content</code> 插槽内容。
          </template>
        </FPopover>
      </FSpace>
    </DemoBox>
    <ApiTable title="FPopover Props" :rows="popoverProps" />
  </div>

  <div v-else-if="slug === 'popconfirm'">
    <FPageHeader title="FPopconfirm 气泡确认" subtitle="替代重型弹窗的就地二次确认提示。" />
    <DemoBox title="危险操作二次确认" :code="popconfirmCode">
      <FPopconfirm
        title="确认回滚到上一版本？"
        description="将中断当前正在执行的构建。"
        @confirm="toast.success('已触发回滚')"
        @cancel="toast.info('已取消操作')"
      >
        <FButton variant="danger">回滚版本</FButton>
      </FPopconfirm>
    </DemoBox>
    <ApiTable title="FPopconfirm Props" :rows="popconfirmProps" />
  </div>

  <div v-else-if="slug === 'progress'">
    <FPageHeader title="FProgress 进度条" subtitle="支持条形动态斜纹与 SVG 环形进度展示。" />
    <DemoBox title="条形与环形进度" :code="progressCode">
      <div style="display: grid; gap: 16px; max-width: 460px">
        <FProgress :percent="pct" striped />
        <FProgress :percent="100" tone="success" />
        <FSpace size="lg">
          <FProgress type="circle" :percent="pct" />
          <FProgress type="circle" :percent="100" tone="success" />
          <FButton size="sm" @click="pct = Math.max(0, pct - 15)">-15%</FButton>
          <FButton size="sm" variant="primary" @click="pct = Math.min(100, pct + 15)">+15%</FButton>
        </FSpace>
      </div>
    </DemoBox>
    <ApiTable title="FProgress Props" :rows="progressProps" />
  </div>

  <div v-else-if="slug === 'spin'">
    <FPageHeader title="FSpin 加载中" subtitle="支持独立旋转指示器或遮罩覆盖整个面板容器。" />
    <DemoBox title="区域遮罩加载" :code="spinCode" canvas>
      <div style="margin-bottom: 12px">
        <FSwitch v-model="spinning" checked-text="加载中" unchecked-text="已完成" />
      </div>
      <FSpin :spinning="spinning" tip="正在拉取镜像...">
        <FCard title="构建状态面板">
          面板内部正在等待容器镜像推送完毕，加载态会自动叠加微模糊遮罩。
        </FCard>
      </FSpin>
    </DemoBox>
    <ApiTable title="FSpin Props" :rows="spinProps" />
  </div>

  <div v-else-if="slug === 'skeleton'">
    <FPageHeader title="FSkeleton 骨架屏" subtitle="数据加载完成前展示结构占位，减少界面跳动。" />
    <DemoBox title="切换骨架与真实内容" :code="skeletonCode">
      <div style="margin-bottom: 12px">
        <FSwitch v-model="skeletonLoading" checked-text="骨架占位中" unchecked-text="展示正文" />
      </div>
      <FSkeleton :loading="skeletonLoading" avatar :rows="3">
        <FCard title="加载完成">真实业务内容已就绪，骨架屏自动切换为子内容。</FCard>
      </FSkeleton>
    </DemoBox>
    <ApiTable title="FSkeleton Props" :rows="skeletonProps" />
  </div>

  <div v-else-if="slug === 'notification'">
    <FPageHeader title="FNotification 通知提醒" subtitle="通过 notify API 在右上角展示带标题与详情的系统通知卡片。" />
    <DemoBox title="命令式系统通知" :code="notifyCode">
      <FSpace wrap>
        <FButton
          variant="primary"
          @click="notify.success({ title: '部署成功', description: 'prod 环境 4 个实例均已通过健康检查。' })"
        >
          成功通知
        </FButton>
        <FButton
          @click="notify.info({ title: '同步完成', description: '已刷新 18 条仓库记录。' })"
        >
          信息通知
        </FButton>
        <FButton
          variant="soft"
          @click="notify.warn({ title: '配额提醒', description: '当前项目对象存储占用已达 85%。' })"
        >
          警告通知
        </FButton>
        <FButton
          variant="danger"
          @click="notify.error({ title: '构建失败', description: 'Dockerfile 第 14 行执行退出码 1。' })"
        >
          错误通知
        </FButton>
        <FButton variant="ghost" @click="notify.clear()">全部关闭</FButton>
      </FSpace>
    </DemoBox>
    <ApiTable title="notify API 方法" kind="events" :rows="notifyMethods" />
  </div>

  <div v-else-if="slug === 'result'">
    <FPageHeader title="FResult 结果页" subtitle="统一反馈发布成功、异常中断或 403/404 权限与路由状态。" />
    <DemoBox title="成功与 404 状态页" :code="resultCode" canvas>
      <FRow :gutter="[16, 16]">
        <FCol :span="12">
          <FCard>
            <FResult status="success" title="发布已完成" subtitle="版本号 v2.4.0 已全量上线至生产集群。">
              <template #extra>
                <FButton size="sm" variant="primary" @click="toast.info('查看监控')">查看监控</FButton>
                <FButton size="sm">返回列表</FButton>
              </template>
            </FResult>
          </FCard>
        </FCol>
        <FCol :span="12">
          <FCard>
            <FResult status="404" title="页面不存在" subtitle="请检查路径拼写或返回工作台首页。">
              <template #extra>
                <FButton size="sm">回到首页</FButton>
              </template>
            </FResult>
          </FCard>
        </FCol>
      </FRow>
    </DemoBox>
    <ApiTable title="FResult Props" :rows="resultProps" />
  </div>
</template>
