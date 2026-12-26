declare module 'virtual:catalog' {
  export const tracks: import('./content/types.ts').TrackMeta[];
}
declare module 'virtual:sandbox/react' {
  const code: string;
  export default code;
}
declare module 'virtual:sandbox/native' {
  const code: string;
  export default code;
}
declare module 'virtual:ts-libs' {
  const libs: Record<string, string>;
  export default libs;
}
