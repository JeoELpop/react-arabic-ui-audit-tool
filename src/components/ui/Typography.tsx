import type { ReactNode } from 'react';
type P={children:ReactNode;className?:string;dir?:string;lang?:string};
/** Design-system titles: each level owns size/weight/leading. */
export const DisplayTitle=({children,className=''}:P)=><h1 className={`text-display font-bold mb-1 ${className}`}>{children}</h1>;
export const SectionTitle=({children,className=''}:P)=><h2 className={`text-title font-semibold ${className}`}>{children}</h2>;
export const SubTitle=({children,className=''}:P)=><h3 className={`text-subtitle font-semibold mt-4 mb-2 ${className}`}>{children}</h3>;
/** Design-system paragraphs. */
export const BodyText=({children,className='',dir,lang}:P)=><p dir={dir} lang={lang} className={`text-body ${className}`}>{children}</p>;
export const MutedText=({children,className='',dir,lang}:P)=><p dir={dir} lang={lang} className={`text-body text-muted ${className}`}>{children}</p>;
export const SmallText=({children,className='',dir,lang}:P)=><p dir={dir} lang={lang} className={`text-small text-muted ${className}`}>{children}</p>;
