// Explicit content types. lesson.ts is authored from the exact pinned manuscript spans.
export type Block={kind:'heading';level:2|3|4;text:string}|{kind:'paragraph';text:string}|{kind:'math';text:string}|{kind:'figure';file:string;alt:string}|{kind:'table';headers:readonly string[];rows:readonly (readonly string[])[]}|{kind:'list';ordered:boolean;items:readonly string[]};
export type Span={id:string;role:'reading'|'prediction'|'reveal'|'question'|'hint'|'solution'|'answer'|'feedback';startLine:number;endLine:number;blocks:readonly Block[]};
