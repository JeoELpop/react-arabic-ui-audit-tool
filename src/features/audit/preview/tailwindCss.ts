/** Generates CSS for the Tailwind utilities found in pasted code (preview approximation). */
const SP: Record<string, string> = { '0': '0', px: '1px', '0.5': '0.125rem', '1': '0.25rem', '1.5': '0.375rem', '2': '0.5rem', '2.5': '0.625rem', '3': '0.75rem', '3.5': '0.875rem', '4': '1rem', '5': '1.25rem', '6': '1.5rem', '8': '2rem', '10': '2.5rem', '12': '3rem', '16': '4rem', '20': '5rem', '24': '6rem', '32': '8rem', full: '100%', auto: 'auto', screen: '100vh' };
const COLORS: Record<string, string> = { white: '#fff', black: '#000', transparent: 'transparent', 'slate-50': '#f8fafc', 'slate-100': '#f1f5f9', 'slate-200': '#e2e8f0', 'slate-300': '#cbd5e1', 'slate-500': '#64748b', 'slate-700': '#334155', 'slate-900': '#0f172a', 'teal-500': '#14b8a6', 'teal-600': '#0d9488', 'teal-700': '#0f766e', 'amber-400': '#fbbf24', 'amber-500': '#f59e0b', 'red-500': '#ef4444', 'red-600': '#dc2626', 'green-500': '#22c55e', 'green-600': '#16a34a', 'blue-500': '#3b82f6', 'blue-600': '#2563eb', 'gray-100': '#f3f4f6', 'gray-200': '#e5e7eb', 'gray-500': '#6b7280', 'gray-700': '#374151', 'gray-900': '#111827' };
const FIXED: Record<string, string> = {
  flex: 'display:flex', grid: 'display:grid', block: 'display:block', 'inline-block': 'display:inline-block', inline: 'display:inline', hidden: 'display:none',
  'flex-col': 'flex-direction:column', 'flex-row': 'flex-direction:row', 'flex-wrap': 'flex-wrap:wrap', 'items-center': 'align-items:center', 'items-start': 'align-items:flex-start', 'items-end': 'align-items:flex-end',
  'justify-center': 'justify-content:center', 'justify-between': 'justify-content:space-between', 'justify-start': 'justify-content:flex-start', 'justify-end': 'justify-content:flex-end',
  'text-left': 'text-align:left', 'text-right': 'text-align:right', 'text-center': 'text-align:center', 'text-start': 'text-align:start', 'text-end': 'text-align:end',
  'text-xs': 'font-size:.75rem', 'text-sm': 'font-size:.875rem', 'text-base': 'font-size:1rem', 'text-lg': 'font-size:1.125rem', 'text-xl': 'font-size:1.25rem', 'text-2xl': 'font-size:1.5rem', 'text-3xl': 'font-size:1.875rem', 'text-4xl': 'font-size:2.25rem',
  'font-bold': 'font-weight:700', 'font-semibold': 'font-weight:600', 'font-medium': 'font-weight:500', 'font-normal': 'font-weight:400',
  uppercase: 'text-transform:uppercase', lowercase: 'text-transform:lowercase', capitalize: 'text-transform:capitalize', underline: 'text-decoration:underline',
  'tracking-wide': 'letter-spacing:.025em', 'tracking-wider': 'letter-spacing:.05em', 'tracking-tight': 'letter-spacing:-.025em', 'tracking-normal': 'letter-spacing:0',
  'leading-tight': 'line-height:1.25', 'leading-normal': 'line-height:1.5', 'leading-relaxed': 'line-height:1.625', 'leading-loose': 'line-height:2',
  rounded: 'border-radius:.25rem', 'rounded-md': 'border-radius:.375rem', 'rounded-lg': 'border-radius:.5rem', 'rounded-xl': 'border-radius:.75rem', 'rounded-full': 'border-radius:9999px', 'rounded-none': 'border-radius:0',
  border: 'border:1px solid #e5e7eb', 'border-2': 'border:2px solid #e5e7eb', 'border-none': 'border:none',
  shadow: 'box-shadow:0 1px 3px rgba(0,0,0,.15)', 'shadow-md': 'box-shadow:0 4px 6px rgba(0,0,0,.12)', 'shadow-lg': 'box-shadow:0 10px 15px rgba(0,0,0,.15)', 'shadow-none': 'box-shadow:none',
  'w-full': 'width:100%', 'h-full': 'height:100%', 'min-h-screen': 'min-height:100vh', 'max-w-sm': 'max-width:24rem', 'max-w-md': 'max-width:28rem', 'max-w-lg': 'max-width:32rem', 'max-w-xl': 'max-width:36rem', 'max-w-7xl': 'max-width:80rem',
  'mx-auto': 'margin-inline:auto', 'object-cover': 'object-fit:cover', 'overflow-hidden': 'overflow:hidden', 'cursor-pointer': 'cursor:pointer',
  relative: 'position:relative', absolute: 'position:absolute', 'list-none': 'list-style:none', 'opacity-50': 'opacity:.5', 'opacity-75': 'opacity:.75',
  'grid-cols-2': 'grid-template-columns:repeat(2,1fr)', 'grid-cols-3': 'grid-template-columns:repeat(3,1fr)', 'grid-cols-4': 'grid-template-columns:repeat(4,1fr)',
  'space-x-reverse': '--tw-space-x-reverse:1', 'rtl:space-x-reverse': '--tw-space-x-reverse:1',
};
const DIR: Record<string, string[]> = {
  m: ['margin'], mx: ['margin-inline'], my: ['margin-block'], mt: ['margin-top'], mb: ['margin-bottom'], ml: ['margin-left'], mr: ['margin-right'], ms: ['margin-inline-start'], me: ['margin-inline-end'],
  p: ['padding'], px: ['padding-inline'], py: ['padding-block'], pt: ['padding-top'], pb: ['padding-bottom'], pl: ['padding-left'], pr: ['padding-right'], ps: ['padding-inline-start'], pe: ['padding-inline-end'],
  gap: ['gap'], w: ['width'], h: ['height'], 'min-w': ['min-width'], 'min-h': ['min-height'], 'max-w': ['max-width'], 'max-h': ['max-height'],
};
const esc = (c: string) => c.replace(/[^a-zA-Z0-9_-]/g, (m) => `\\${m}`);
function ruleFor(cls: string): string | null {
  const base = cls.replace(/^(sm|md|lg|xl|hover|focus|dark|rtl|ltr):/, '');
  if (FIXED[base]) return `.${esc(cls)}{${FIXED[base]}}`;
  const arb = base.match(/^([a-z-]+)-\[([^\]]+)\]$/);
  if (arb) {
    const props = DIR[arb[1]] ?? ({ text: ['font-size'], bg: ['background-color'], leading: ['line-height'], rounded: ['border-radius'] } as Record<string, string[]>)[arb[1]];
    if (props) return `.${esc(cls)}{${props.map((p) => `${p}:${arb[2].replace(/_/g, ' ')}`).join(';')}}`;
  }
  const sp = base.match(/^(-?)([a-z]+(?:-[a-z]+)?)-([\d.]+|px|full|auto|screen)$/);
  if (sp && DIR[sp[2]] && SP[sp[3]]) return `.${esc(cls)}{${DIR[sp[2]].map((p) => `${p}:${sp[1]}${SP[sp[3]]}`).join(';')}}`;
  const space = base.match(/^space-(x|y)-([\d.]+)$/);
  if (space && SP[space[2]]) return `.${esc(cls)}>*+*{margin-${space[1] === 'x' ? 'inline-start' : 'top'}:${SP[space[2]]}}`;
  const col = base.match(/^(bg|text|border)-([a-z]+(?:-\d+)?)$/);
  if (col && COLORS[col[2]]) {
    const prop = col[1] === 'bg' ? 'background-color' : col[1] === 'text' ? 'color' : 'border-color';
    return `.${esc(cls)}{${prop}:${COLORS[col[2]]}}`;
  }
  return null;
}
export function tailwindCssFor(source: string): string {
  const classes = new Set<string>();
  for (const m of source.matchAll(/class(?:Name)?\s*=\s*(?:"([^"]*)"|'([^']*)'|\{`([^`]*)`\}|\{"([^"]*)"\})/g))
    (m[1] ?? m[2] ?? m[3] ?? m[4] ?? '').split(/\s+/).filter(Boolean).forEach((c) => classes.add(c));
  return [...classes].map(ruleFor).filter(Boolean).join('\n');
}
