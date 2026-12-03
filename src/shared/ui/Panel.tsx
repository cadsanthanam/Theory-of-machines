import type {ReactNode} from 'react';
export function Panel({title,children,actions,className=''}:{title?:string;children:ReactNode;actions?:ReactNode;className?:string}){
 return <section className={'panel min-w-0 rounded-[10px] border border-divider bg-surface p-3 sm:p-4 '+className}>{(title||actions)&&<div className="mb-3 flex flex-wrap items-center justify-between gap-2">{title&&<h2 className="m-0 text-base font-semibold">{title}</h2>}{actions}</div>}{children}</section>;
}
