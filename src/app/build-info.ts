export interface BuildInfo {
  readonly commit: string;
  readonly buildId: string;
  readonly lockSha256: string;
  readonly catalogueSha256: string;
  readonly mode: 'production' | 'preview' | 'candidate';
  readonly scopeSha256?: string;
  readonly candidateTopics?: readonly {id:string;scope:string}[];
}
declare global {
  const __TOMM_BUILD_INFO__: BuildInfo;
}
