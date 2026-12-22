import { createApp } from 'vue';
import FeiUI, { initTheme } from 'fei-ui';
import '../src/styles/index.css';
import './docs.css';
import App from './App.vue';

initTheme('fei-ui-docs-theme', 'light');

const app = createApp(App);
app.use(FeiUI);
app.mount('#app');
