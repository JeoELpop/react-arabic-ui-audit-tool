import type { ButtonHTMLAttributes } from 'react';
export function Button({className='',...props}:ButtonHTMLAttributes<HTMLButtonElement>){
 return <button {...props} className={`bg-accent hover:bg-accent-hover text-white rounded-full px-4 py-2 cursor-pointer font-sans ${className}`}/>;
}
