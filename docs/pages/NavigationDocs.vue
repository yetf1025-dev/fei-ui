<script setup lang="ts">
import { ref } from 'vue';
import { toast } from 'fei-ui';
import DemoBox from '../components/DemoBox.vue';
import ApiTable from '../components/ApiTable.vue';

defineProps<{
  slug: string;
}>();

const activeMenu = ref('runs');
const openMenus = ref(['deploy']);
const collapsed = ref(false);

const breadcrumbCode = `<FBreadcrumb>
  <FBreadcrumbItem icon="home" @click="toast.info('回到首页')">首页</FBreadcrumbItem>
  <FBreadcrumbItem @click="toast.info('进入运行中心')">运行中心</FBreadcrumbItem>
  <FBreadcrumbItem current>RUN-2841 详情</FBreadcrumbItem>
</FBreadcrumb>`;

const menuCode = `<FMenu v-model:active-key="activeMenu" v-model:open-keys="openMenus" :collapsed="collapsed" style="width: 240px">
  <FMenuItem item-key="home" icon="home">工作台</FMenuItem>
  <FSubMenu item-key="deploy" title="部署中心" icon="deploy">
    <FMenuItem item-key="runs" badge="6">运行记录</FMenuItem>
    <FMenuItem item-key="approvals">待审批</FMenuItem>
  </FSubMenu>
  <FMenuItem item-key="settings" icon="settings">系统设置</FMenuItem>
</FMenu>`;

const dropdownCode = `<FDropdown @select="(cmd) => toast.info('触发命令：' + cmd)">
  <FButton icon="chevronDown">更多操作</FButton>
  <template #menu>
    <FDropdownItem command="clone" icon="copy">克隆配置</FDropdownItem>
    <FDropdownItem command="export" icon="download">导出 YAML</FDropdownItem>
    <FDropdownItem command="delete" icon="trash" danger divided>删除实例</FDropdownItem>
  </template>
</FDropdown>`;

const backTopCode = `<FBackTop :visibility-height="300" />`;

const breadcrumbProps = [
  { name: 'separator (FBreadcrumb)', desc: '分隔符字符串', type: 'string', default: "'/'" },
  { name: 'href / icon / current', desc: 'Item 链接、图标与是否当前页', type: 'string / boolean', default: '—' },
];

const menuProps = [
  { name: 'activeKey', desc: '当前选中菜单项 key（v-model:activeKey）', type: 'string', default: "''" },
  { name: 'openKeys', desc: '展开的子菜单 key 数组（v-model:openKeys）', type: 'string[]', default: '[]' },
  { name: 'mode', desc: '菜单方向', type: "'vertical' | 'horizontal'", default: "'vertical'" },
  { name: 'collapsed', desc: '是否折叠为窄图标列（仅垂直模式）', type: 'boolean', default: 'false' },
];

const dropdownProps = [
  { name: 'trigger', desc: '触发方式', type: "'click' | 'hover'", default: "'click'" },
  { name: 'placement', desc: '弹层对齐位置', type: "'bottom-start' | 'bottom-end' | 'top-start' | 'top-end'", default: "'bottom-start'" },
  { name: 'command / danger / divided', desc: 'DropdownItem 命令值、危险高亮与分割线', type: 'string / boolean', default: '—' },
];

const backTopProps = [
  { name: 'visibilityHeight', desc: '滚动高度超过多少像素后显示', type: 'number', default: '300' },
  { name: 'right / bottom', desc: '距离右下角偏移（px）', type: 'number', default: '28 / 28' },
  { name: 'target', desc: '自定义滚动容器选择器（默认 window）', type: 'string', default: '—' },
];
</script>

<template>
  <div v-if="slug === 'breadcrumb'">
    <FPageHeader title="FBreadcrumb 面包屑" subtitle="展示当前层级路径，支持自定义分隔符与图标。" />
    <DemoBox title="基础面包屑" :code="breadcrumbCode">
      <FBreadcrumb>
        <FBreadcrumbItem icon="home" @click="toast.info('回到首页')">首页</FBreadcrumbItem>
        <FBreadcrumbItem @click="toast.info('进入运行中心')">运行中心</FBreadcrumbItem>
        <FBreadcrumbItem current>RUN-2841 详情</FBreadcrumbItem>
      </FBreadcrumb>
    </DemoBox>
    <ApiTable title="FBreadcrumb / FBreadcrumbItem Props" :rows="breadcrumbProps" />
  </div>

  <div v-else-if="slug === 'menu'">
    <FPageHeader title="FMenu 多级菜单" subtitle="支持垂直展开、窄列折叠（Popover 子菜单）和水平顶部导航。" />
    <DemoBox title="垂直多级与折叠菜单" :code="menuCode" canvas>
      <div style="margin-bottom: 12px">
        <FButton size="sm" @click="collapsed = !collapsed">{{ collapsed ? '展开菜单' : '折叠菜单' }}</FButton>
      </div>
      <FMenu
        v-model:active-key="activeMenu"
        v-model:open-keys="openMenus"
        :collapsed="collapsed"
        :style="{ width: collapsed ? undefined : '240px' }"
      >
        <FMenuItem item-key="home" icon="home">工作台</FMenuItem>
        <FSubMenu item-key="deploy" title="部署中心" icon="deploy">
          <FMenuItem item-key="runs" badge="6">运行记录</FMenuItem>
          <FMenuItem item-key="approvals">待审批</FMenuItem>
        </FSubMenu>
        <FMenuItem item-key="settings" icon="settings">系统设置</FMenuItem>
      </FMenu>
    </DemoBox>
    <ApiTable title="FMenu Props" :rows="menuProps" />
  </div>

  <div v-else-if="slug === 'dropdown'">
    <FPageHeader title="FDropdown 下拉菜单" subtitle="向下或向上弹出的命令菜单列表，支持点击与悬停两种触发模式。" />
    <DemoBox title="上下文操作菜单" :code="dropdownCode">
      <FSpace>
        <FDropdown @select="(cmd) => toast.info(`触发命令：${cmd}`)">
          <FButton icon="chevronDown">点击弹出</FButton>
          <template #menu>
            <FDropdownItem command="clone" icon="copy">克隆配置</FDropdownItem>
            <FDropdownItem command="export" icon="download">导出 YAML</FDropdownItem>
            <FDropdownItem command="delete" icon="trash" danger divided>删除实例</FDropdownItem>
          </template>
        </FDropdown>

        <FDropdown trigger="hover" placement="bottom-end" @select="(cmd) => toast.info(`悬停选择：${cmd}`)">
          <FButton variant="soft">悬停菜单</FButton>
          <template #menu>
            <FDropdownItem command="restart" icon="refresh">重启服务</FDropdownItem>
            <FDropdownItem command="logs" icon="file">查看日志</FDropdownItem>
          </template>
        </FDropdown>
      </FSpace>
    </DemoBox>
    <ApiTable title="FDropdown Props" :rows="dropdownProps" />
  </div>

  <div v-else-if="slug === 'back-top'">
    <FPageHeader title="FBackTop 回到顶部" subtitle="长页面滚动超过指定高度后显示在右下角，点击平滑滚回顶部。" />
    <DemoBox title="全局监听窗口滚动" :code="backTopCode">
      <FAlert tone="info">
        当前文档站已全局挂载 <code class="doc-code-inline">&lt;FBackTop /&gt;</code>，向下滚动页面超过 300px 后即可在右下角看到悬浮按钮。
      </FAlert>
    </DemoBox>
    <ApiTable title="FBackTop Props" :rows="backTopProps" />
  </div>
</template>
