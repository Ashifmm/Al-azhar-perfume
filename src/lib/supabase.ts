import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = String(import.meta.env?.VITE_SUPABASE_URL ?? '').trim();
export const SUPABASE_ANON_KEY = String(import.meta.env?.VITE_SUPABASE_ANON_KEY ?? '').trim();

export const SUPABASE_CONFIG_ERROR: string | null = (() => {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return 'Missing Supabase environment variables. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment/build settings.';
  }
  if (!/^https:\/\/[a-z0-9.-]+/i.test(SUPABASE_URL)) {
    return 'Invalid VITE_SUPABASE_URL format. Expected an https://*.supabase.co URL.';
  }
  return null;
})();

export const isSupabaseConfigured = !SUPABASE_CONFIG_ERROR;

const safeBrowserStorage = {
  getItem: (key: string): string | null => {
    try {
      return typeof window !== 'undefined' && window.localStorage
        ? window.localStorage.getItem(key)
        : null;
    } catch {
      return null;
    }
  },
  setItem: (key: string, value: string): void => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(key, value);
      }
    } catch {
      // Ignore storage quota or SecurityError in restricted environments
    }
  },
  removeItem: (key: string): void => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(key);
      }
    } catch {
      // Ignore storage errors
    }
  }
};

export const supabase = createClient(
  isSupabaseConfigured ? SUPABASE_URL : 'https://unconfigured.supabase.co',
  isSupabaseConfigured ? SUPABASE_ANON_KEY : 'unconfigured-anon-key',
  {
    auth: {
      storage: safeBrowserStorage,
      persistSession: true,
      autoRefreshToken: true
    }
  }
);

