/** Single source of truth mirrored into Tailwind via theme.css @theme. */
export const tokens = {
  color: { bg:'#0f172a', surface:'#1e293b', surfaceMuted:'#0f172a', border:'#334155',
    text:'#e2e8f0', muted:'#94a3b8', accent:'#14b8a6', accentHover:'#0f766e',
    success:'#2dd4bf', error:'#f59e0b', warning:'#fbbf24', info:'#5eead4', fix:'#99f6e4', code:'#020617' },
  font: { sans:'"IBM Plex Sans Arabic","Segoe UI",system-ui,sans-serif', mono:'ui-monospace,monospace' },
  radius: { panel:'1rem', control:'0.75rem', pill:'999px' },
} as const;
export type SeverityTone = 'error'|'warning'|'info';
