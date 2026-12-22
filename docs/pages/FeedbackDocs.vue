<script setup lang="ts">
import { ref } from 'vue';
import { confirm, toast } from 'fei-ui';
import DemoBox from '../components/DemoBox.vue';
import ApiTable from '../components/ApiTable.vue';

defineProps<{
  slug: string;
}>();

const modalOpen = ref(false);
const modalConfirmOpen = ref(false);
const drawerRight = ref(false);
const drawerLeft = ref(false);
const modalInput = ref('');

function handleConfirm(): void {
  toast.success(`已提交：${modalInput.value || '默认配置'}`);
  modalOpen.value = false;
}

async function runImperativeConfirm(): Promise<void> {
  const ok = await confirm({
    title: '确认重启生产服务？',
    content: '将依次滚动重启 3 个副本实例，耗时约 30 秒。',
    confirmText: '立即重启',
    variant: 'danger',
  });
  if (ok) {
    toast.success('已确认重启');
  } else {
    toast.info('已取消');
  }
}

const alertCode = `<FAlert tone="info" title="提示">系统将于今晚 23:00 进行例行数据库索引优化。</FAlert>
<FAlert tone="success">所有工作节点均已就绪。</FAlert>
<FAlert tone="warn" closable>检测到 2 个节点的磁盘使用率超过 85%。</FAlert>
<FAlert tone="error">无法连接到远程包源，请检查网络策略。</FAlert>`;

const toastCode = `<FButton @click="toast.info('正在同步元数据')">信息提示</FButton>
<FButton variant="primary" @click="toast.success('配置保存成功')">成功提示</FButton>
<FButton variant="soft" @click="toast.warn('连接池接近上限')">警告提示</FButton>
<FButton variant="danger" @click="toast.error('鉴权失败，请重新登录')">错误提示</FButton>`;

const modalCode = `<FButton variant="primary" @click="modalOpen = true">打开表单模态框</FButton>
<FButton variant="danger" @click="modalConfirmOpen = true">危险确认框</FButton>

<FModal v-model:open="modalOpen" title="新建环境变量" subtitle="将写入当前项目工作区" @confirm="handleConfirm">
  <FForm>
    <FFormItem label="变量名" required>
      <FInput v-model="modalInput" placeholder="例如：API_TIMEOUT_MS" />
    </FFormItem>
  </FForm>
</FModal>`;

const drawerCode = `<FButton variant="primary" @click="drawerRight = true">打开右侧详情抽屉</FButton>
<FButton @click="drawerLeft = true">打开左侧导航抽屉</FButton>

<FDrawer v-model:open="drawerRight" title="运行日志详情" subtitle="RUN-2841">
  <FDescriptions bordered>
    <FDescriptionItem label="状态"><FBadge tone="success" dot>执行完成</FBadge></FDescriptionItem>
    <FDescriptionItem label="耗时">42 秒</FDescriptionItem>
  </FDescriptions>
</FDrawer>`;

const tooltipCode = `<FTooltip content="顶部文字提示" placement="top"><FButton>上方</FButton></FTooltip>
<FTooltip content="底部文字提示" placement="bottom"><FButton>下方</FButton></FTooltip>
<FTooltip content="左侧文字提示" placement="left"><FButton>左侧</FButton></FTooltip>
<FTooltip content="右侧文字提示" placement="right"><FButton>右侧</FButton></FTooltip>`;

// 多行示例:提示默认传送到 body,放在可滚动容器里也不会被裁切
const tooltipMultilineCode = `<FTooltip :content="longText" multiline placement="bottom"><FButton>查看完整说明</FButton></FTooltip>
<FTooltip :content="longText" multiline :max-width="480" placement="bottom"><FButton>更宽的多行提示</FButton></FTooltip>`;

const tooltipLongText =
  '对当前变更（工作区 diff / MR）做多视角对抗性代码审查，只报经独立验证的真实问题。\n当用户提到代码审查、Code Review、CR、代码评审时使用；不触发全量审查与已知故障根因排查。';

const alertProps = [
  { name: 'tone', desc: '提示语义', type: "'neutral' | 'info' | 'success' | 'warn' | 'error'", default: "'info'" },
  { name: 'title', desc: '可选标题', type: 'string', default: '—' },
  { name: 'closable', desc: '是否显示关闭按钮', type: 'boolean', default: 'false' },
  { name: 'showIcon', desc: '是否显示语义图标', type: 'boolean', default: 'true' },
];

const toastMethods = [
  { name: 'toast.success(msg, duration?)', desc: '弹出成功轻提示', type: '返回 toast id (number)' },
  { name: 'toast.error(msg, duration?)', desc: '弹出错误轻提示', type: '返回 toast id (number)' },
  { name: 'toast.info(msg, duration?)', desc: '弹出普通信息提示', type: '返回 toast id (number)' },
  { name: 'toast.warn(msg, duration?)', desc: '弹出警告轻提示', type: '返回 toast id (number)' },
  { name: 'toast.clear()', desc: '立即清除全部活跃提示', type: 'void' },
];

const modalProps = [
  { name: 'open', desc: '是否打开（v-model:open）', type: 'boolean', default: '必填' },
  { name: 'title / subtitle', desc: '弹窗标题与副标题', type: 'string', default: '—' },
  { name: 'size', desc: '弹窗宽度档位', type: "'sm' | 'md' | 'lg'", default: "'md'" },
  { name: 'confirmVariant', desc: '确认按钮样式', type: "'primary' | 'danger'", default: "'primary'" },
  { name: 'confirmLoading', desc: '确认按钮加载态', type: 'boolean', default: 'false' },
];

const drawerProps = [
  { name: 'open', desc: '是否打开（v-model:open）', type: 'boolean', default: '必填' },
  { name: 'placement', desc: '滑出方向', type: "'right' | 'left'", default: "'right'" },
  { name: 'width', desc: '抽屉宽度', type: 'string', default: "'560px'" },
  { name: 'maskClosable', desc: '点击遮罩是否关闭', type: 'boolean', default: 'true' },
];

const tooltipProps = [
  { name: 'content', desc: '提示内容', type: 'string', default: '必填' },
  { name: 'placement', desc: '出现方向（空间不足时自动翻转）', type: "'top' | 'bottom' | 'left' | 'right'", default: "'top'" },
  { name: 'disabled', desc: '是否禁用提示', type: 'boolean', default: 'false' },
  { name: 'multiline', desc: '多行模式：长文本自动换行并保留换行符', type: 'boolean', default: 'false' },
  { name: 'maxWidth', desc: '多行模式的最大宽度（数字按 px 计）', type: 'number | string', default: '320' },
  { name: 'teleport', desc: '传送到 body 并固定定位，不被 overflow 容器裁切', type: 'boolean', default: 'true' },
];
</script>

<template>
  <div v-if="slug === 'alert'">
    <FPageHeader title="FAlert 提示条" subtitle="页面内嵌语义横幅，支持标题、图标和可关闭交互。" />
    <DemoBox title="四种状态提示条" :code="alertCode">
      <div style="display: grid; gap: 10px">
        <FAlert tone="info" title="维护通知">系统将于今晚 23:00 进行例行数据库索引优化。</FAlert>
        <FAlert tone="success">所有工作节点均已就绪。</FAlert>
        <FAlert tone="warn" closable>检测到 2 个节点的磁盘使用率超过 85%。</FAlert>
        <FAlert tone="error">无法连接到远程包源，请检查网络策略。</FAlert>
      </div>
    </DemoBox>
    <ApiTable title="FAlert Props" :rows="alertProps" />
  </div>

  <div v-else-if="slug === 'toast'">
    <FPageHeader title="FToast 轻提示" subtitle="通过 toast.success / error / info / warn 命令式呼出，右下角堆叠并自动消隐。" />
    <DemoBox title="命令式调用" :code="toastCode">
      <div class="f-row" style="flex-wrap: wrap">
        <FButton @click="toast.info('正在同步元数据')">信息提示</FButton>
        <FButton variant="primary" @click="toast.success('配置保存成功')">成功提示</FButton>
        <FButton variant="soft" @click="toast.warn('连接池接近上限')">警告提示</FButton>
        <FButton variant="danger" @click="toast.error('鉴权失败，请重新登录')">错误提示</FButton>
        <FButton variant="ghost" @click="toast.clear()">清空全部</FButton>
      </div>
    </DemoBox>
    <ApiTable title="toast API 方法" kind="events" :rows="toastMethods" />
  </div>

  <div v-else-if="slug === 'modal'">
    <FPageHeader title="FModal 模态框" subtitle="Teleport 至 body 的居中对话框，支持 ESC 关闭、遮罩点击与 Promise 命令式 confirm()。" />
    <DemoBox title="表单弹窗、危险确认与命令式 confirm()" :code="modalCode">
      <div class="f-row" style="flex-wrap: wrap">
        <FButton variant="primary" @click="modalOpen = true">打开表单模态框</FButton>
        <FButton variant="danger" @click="modalConfirmOpen = true">危险确认框</FButton>
        <FButton variant="soft" @click="runImperativeConfirm">Promise confirm() 调用</FButton>
      </div>

      <FModal v-model:open="modalOpen" title="新建环境变量" subtitle="将写入当前项目工作区" @confirm="handleConfirm">
        <FForm>
          <FFormItem label="变量名" required>
            <FInput v-model="modalInput" placeholder="例如：API_TIMEOUT_MS" />
          </FFormItem>
        </FForm>
      </FModal>

      <FModal
        v-model:open="modalConfirmOpen"
        size="sm"
        title="确认销毁实例？"
        confirm-text="确认销毁"
        confirm-variant="danger"
        @confirm="modalConfirmOpen = false; toast.success('已触发销毁任务')"
      >
        此操作将停止目标容器并回收临时磁盘空间，无法撤销。
      </FModal>
    </DemoBox>
    <ApiTable title="FModal Props" :rows="modalProps" />
  </div>

  <div v-else-if="slug === 'drawer'">
    <FPageHeader title="FDrawer 抽屉" subtitle="从屏幕左右滑出的详情面板，适合查看上下文信息与多步编辑。" />
    <DemoBox title="左右侧滑抽屉" :code="drawerCode">
      <div class="f-row">
        <FButton variant="primary" @click="drawerRight = true">打开右侧详情抽屉</FButton>
        <FButton @click="drawerLeft = true">打开左侧导航抽屉</FButton>
      </div>

      <FDrawer v-model:open="drawerRight" title="运行日志详情" subtitle="RUN-2841">
        <FDescriptions bordered>
          <FDescriptionItem label="状态"><FBadge tone="success" dot>执行完成</FBadge></FDescriptionItem>
          <FDescriptionItem label="耗时">42 秒</FDescriptionItem>
          <FDescriptionItem label="执行节点">worker-runner-02</FDescriptionItem>
        </FDescriptions>
        <template #footer>
          <FButton @click="drawerRight = false">关闭</FButton>
        </template>
      </FDrawer>

      <FDrawer v-model:open="drawerLeft" placement="left" width="360px" title="快速导航">
        左侧抽屉适合在窄屏下展示二级目录。
      </FDrawer>
    </DemoBox>
    <ApiTable title="FDrawer Props" :rows="drawerProps" />
  </div>

  <div v-else-if="slug === 'tooltip'">
    <FPageHeader title="FTooltip 文字提示" subtitle="悬浮/聚焦提示，支持四个方向、多行长文本与视口防溢出。" />
    <DemoBox title="四个方向" :code="tooltipCode">
      <div class="f-row" style="flex-wrap: wrap; gap: 14px; padding: 14px 0">
        <FTooltip content="顶部文字提示" placement="top"><FButton>上方</FButton></FTooltip>
        <FTooltip content="底部文字提示" placement="bottom"><FButton>下方</FButton></FTooltip>
        <FTooltip content="左侧文字提示" placement="left"><FButton>左侧</FButton></FTooltip>
        <FTooltip content="右侧文字提示" placement="right"><FButton>右侧</FButton></FTooltip>
      </div>
    </DemoBox>
    <DemoBox title="多行长文本" :code="tooltipMultilineCode">
      <div class="f-row" style="flex-wrap: wrap; gap: 14px; padding: 14px 0">
        <FTooltip :content="tooltipLongText" multiline placement="bottom"><FButton>查看完整说明</FButton></FTooltip>
        <FTooltip :content="tooltipLongText" multiline :max-width="480" placement="bottom"><FButton>更宽的多行提示</FButton></FTooltip>
      </div>
    </DemoBox>
    <ApiTable title="FTooltip Props" :rows="tooltipProps" />
  </div>
</template>
