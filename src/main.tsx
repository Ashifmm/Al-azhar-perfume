import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

declare global {
  interface Window {
    __AL_AZHAR_MOUNTED__?: boolean;
    __AL_AZHAR_CLEAR_BOOT_TIMER__?: () => void;
  }
}

const rootElement = document.getElementById('root');

if (rootElement) {
  try {
    createRoot(rootElement).render(<App />);
    window.__AL_AZHAR_MOUNTED__ = true;
    window.__AL_AZHAR_CLEAR_BOOT_TIMER__?.();
  } catch (err) {
    console.error('Failed to mount AL AZHAR PERFUMES:', err);
    window.__AL_AZHAR_CLEAR_BOOT_TIMER__?.();
    const message =
      err instanceof Error ? err.message : 'Unable to initialize storefront application.';
    rootElement.textContent = '';
    const wrapper = document.createElement('div');
    wrapper.className =
      'min-h-screen flex flex-col items-center justify-center bg-[#FAF9F6] text-[#1A1513] px-6 text-center gap-3';
    const heading = document.createElement('p');
    heading.className = 'text-xs font-semibold uppercase tracking-[0.25em] text-[#9A752C]';
    heading.textContent = 'AL AZHAR PERFUMES · Initialization Error';
    const detail = document.createElement('p');
    detail.className = 'text-sm text-[#524E48] max-w-md';
    detail.textContent = message;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className =
      'px-5 py-2.5 bg-[#C5A059] hover:bg-[#B38E46] text-white text-xs font-semibold uppercase tracking-wider rounded cursor-pointer';
    btn.textContent = 'Reload Page';
    btn.onclick = () => window.location.reload();
    wrapper.append(heading, detail, btn);
    rootElement.appendChild(wrapper);
  }
}
