import { startApp } from './app';

const canvas = document.getElementById('view') as HTMLCanvasElement;
startApp(canvas).then((app) => { Object.assign(window, { app }); }, (e: unknown) => {
  console.error(e);
  document.getElementById('ui')!.innerHTML = '<div class="toast">This phone or browser could not start 3D graphics. Try an up-to-date version of Chrome.</div>';
});
if (import.meta.env.PROD && import.meta.env.MODE !== 'single' && 'serviceWorker' in navigator && location.protocol.startsWith('http')) {
  addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => { /* the game still works online */ }); });
}
