import type {ReactNode} from 'react';
type Layout='simulation-first'|'construction-first'|'plot-first'|'calculation-first';
export function Workspace({layout='simulation-first',primary,inspector,secondary}:{layout?:Layout;primary:ReactNode;inspector:ReactNode;secondary?:ReactNode}){
 return <div className="engineering-workspace" data-layout={layout}><div className="engineering-primary">{primary}</div><aside className="engineering-inspector" aria-label="Parameters and results">{inspector}</aside>{secondary&&<div className="engineering-secondary">{secondary}</div>}</div>;
}
export function Metrics({children}:{children:ReactNode}){return <dl className="grid grid-cols-3 gap-2 rounded-md bg-subtle p-2 text-sm">{children}</dl>;}
export function Metric({label,children}:{label:string;children:ReactNode}){return <div className="min-w-0 px-2"><dt className="text-xs text-muted">{label}</dt><dd className="mt-1 font-semibold tabular-nums text-xl leading-tight break-words">{children}</dd></div>;}
