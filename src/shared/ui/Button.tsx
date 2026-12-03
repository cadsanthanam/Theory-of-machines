import type {ButtonHTMLAttributes,ReactNode} from 'react';
type Tone='primary'|'secondary'|'quiet'|'danger';
const tones:Record<Tone,string>={
 primary:'bg-primary text-on-primary border-primary hover:brightness-95',
 secondary:'bg-surface text-ink border-control hover:bg-subtle',
 quiet:'bg-transparent text-muted border-transparent hover:bg-subtle hover:text-ink',
 danger:'bg-surface text-[var(--error)] border-control hover:bg-subtle'
};
export function Button({tone='secondary',className='',type='button',children,...props}:ButtonHTMLAttributes<HTMLButtonElement>&{tone?:Tone;children?:ReactNode}){
 return <button type={type} {...props} className={'ui-button inline-flex min-h-11 items-center justify-center gap-2 rounded-md border px-3 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 '+tones[tone]+' '+className}>{children}</button>;
}
export function IconButton({label,children,...props}:Omit<ButtonHTMLAttributes<HTMLButtonElement>,'aria-label'|'title'>&{label:string;children:ReactNode}){
 return <Button {...props} tone="quiet" aria-label={label} title={label} className={'ui-icon-button size-11 shrink-0 p-0 '+(props.className??'')}>{children}</Button>;
}
