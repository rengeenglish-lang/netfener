import test from "node:test";
import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import { interfaceDesign, interfaceDesignScript, DESIGN_STORAGE_KEY } from "../lib/interface-design";
function boot(search = "", saved: string | null = null, blocked = false, fallback: "ios" | "classic" = "ios") {
  const document = { documentElement: { dataset: {} as Record<string,string> } };
  let value = saved;
  runInNewContext(interfaceDesignScript(fallback), { document, location: { search }, URLSearchParams, localStorage: { getItem: () => {if(blocked) throw Error(); return value;}, setItem: (key:string,v:string) => {if(blocked) throw Error(); assert.equal(key,DESIGN_STORAGE_KEY);value=v;} } });
  return {design:document.documentElement.dataset.interface,saved:value};
}
test("iOS defaults before paint and old design remains selectable",()=>{
 assert.equal(boot().design,"ios");assert.equal(boot("","classic").design,"classic");assert.equal(boot("","ios").design,"ios");
 assert.equal(boot("","garbage").design,"ios");assert.equal(interfaceDesign("untrusted","classic"),"classic");
});
test("recovery URL overrides and saves previous preference",()=>{
 assert.deepEqual(boot("?design=classic","ios"),{design:"classic",saved:"classic"});
 assert.deepEqual(boot("?design=ios","classic"),{design:"ios",saved:"ios"});
 assert.equal(boot("?design=invalid","classic").design,"classic");
});
test("blocked storage never prevents switching or rendering",()=>{
 assert.equal(boot("",null,true).design,"ios");assert.equal(boot("?design=classic",null,true).design,"classic");
});
test("deployment default can return new visitors to classic without losing existing choices",()=>{
 assert.equal(boot("",null,false,"classic").design,"classic");assert.equal(boot("","ios",false,"classic").design,"ios");
});
