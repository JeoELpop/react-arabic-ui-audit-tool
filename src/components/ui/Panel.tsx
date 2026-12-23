import type { ReactNode } from 'react';
export const Panel=({children}:{children:ReactNode})=>
 <section className="bg-surface border border-border rounded-panel p-5 sm:p-6 shadow-lg anim-rise">{children}</section>;
export const PanelHeader=({children}:{children:ReactNode})=>
 <div className="flex justify-between items-start gap-3 flex-wrap">{children}</div>;
