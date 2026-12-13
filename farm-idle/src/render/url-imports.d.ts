/** Vite liefert bei `?url` die URL der Datei als String (hier für das .glb-Modell). */
declare module '*?url' {
  const url: string;
  export default url;
}
