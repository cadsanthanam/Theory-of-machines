// `?gz` imports (vite.gz-assets.ts): the URL of a binary asset that a build ships gzipped; read it with fetchInflated (inflate.ts).
declare module '*?gz' {
  const url: string;
  export default url;
}
