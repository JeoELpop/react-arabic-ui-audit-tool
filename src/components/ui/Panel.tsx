import type { ReactNode } from 'react';
export const Panel=({children}:{children:ReactNode})=>
 <section className="bg-surface border border-border rounded-panel p-4">{children}</section>;
export const PanelHeader=({children}:{children:ReactNode})=>
 <div className="flex justify-between items-center gap-2 flex-wrap">{children}</div>;
