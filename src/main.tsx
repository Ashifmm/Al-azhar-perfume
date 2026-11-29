import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const rootElement = document.getElementById('root');

if (rootElement) {
  try {
    createRoot(rootElement).render(<App />);
  } catch (err) {
    console.error('Failed to mount AL AZHAR PERFUMES:', err);
    rootElement.textContent =
      'AL AZHAR PERFUMES could not initialize. Please reload the page.';
  }
}
