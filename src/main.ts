import { startApp } from './app';

const root = document.querySelector('#app');
if (root instanceof HTMLElement) {
  startApp(root).then((stop) => {
    if (import.meta.hot) import.meta.hot.dispose(() => stop());
  });
}
