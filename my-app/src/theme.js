// public/index.html sets data-theme before first paint; this is the switch.
export function setTheme(dark) {
  const theme = dark ? 'dark' : 'light';
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem('theme', theme); } catch { /* blocked: lasts until reload */ }
}

export function watchTheme(changed) {
  const watcher = new MutationObserver(changed);
  watcher.observe(document.documentElement, { attributeFilter: ['data-theme'] });
  return () => watcher.disconnect();
}

export const isDark = () => document.documentElement.dataset.theme === 'dark';
