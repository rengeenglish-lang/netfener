export type InterfaceDesign = "ios" | "classic";
export const DESIGN_STORAGE_KEY = "netfener-interface-design";
export function interfaceDesign(value: unknown, fallback: InterfaceDesign = "ios"): InterfaceDesign {
  return value === "ios" || value === "classic" ? value : fallback;
}
/** Runs before paint. Query override is also a recovery link if browser storage is unavailable. */
export function interfaceDesignScript(defaultDesign: InterfaceDesign) {
  return `(function(){var d=document.documentElement,v=${JSON.stringify(defaultDesign)};try{var q=new URLSearchParams(location.search).get('design');var s=null;try{s=localStorage.getItem('${DESIGN_STORAGE_KEY}')}catch(e){}if(q==='ios'||q==='classic'){v=q;try{localStorage.setItem('${DESIGN_STORAGE_KEY}',v)}catch(e){}}else if(s==='ios'||s==='classic'){v=s}}catch(e){}d.dataset.interface=v})()`;
}
