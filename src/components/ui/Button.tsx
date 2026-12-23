import type { ButtonHTMLAttributes } from 'react';
export function Button({className='',...props}:ButtonHTMLAttributes<HTMLButtonElement>){
 return <button {...props} className={`bg-accent hover:bg-accent-hover text-white rounded-full px-4 py-2 cursor-pointer font-sans transition duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[.98] focus-visible:outline-2 focus-visible:outline-accent ${className}`}/>;
}
