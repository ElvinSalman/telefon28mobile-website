import type {Product} from '@/data/products';
import {storageKey,storageOptions,normalizeSearch} from './selection-options';
const escape=(s:string)=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
/** Only remove known structured option suffixes; preserve generation/Pro/Max/Plus/Ultra. */
export function modelFamily(p:Product){
 let name=normalizeSearch(p.name);
 const storage=normalizeSearch(p.storage).replace(/\s*(gb|tb)\b/g,'$1');
 const suffixes=[normalizeSearch(p.color),storage].filter(Boolean);
 for(let pass=0;pass<2;pass++)for(const value of suffixes){const pattern=escape(value).replace(/(gb|tb)$/,'\\s*$1').replace(/ /g,'\\s+');name=name.replace(new RegExp('(?:\\s+|\\s*[-·,/]\\s*)'+pattern+'$','i'),'').trim();}
 return JSON.stringify([normalizeSearch(p.brand),p.category,name,p.condition||'unknown']);
}
export function productFamily(products:Product[],p:Product){const key=modelFamily(p);return products.filter(x=>modelFamily(x)===key);}
export function storageVariants(products:Product[],p:Product){const family=productFamily(products,p);return storageOptions(family.map(x=>x.storage),p.storage).map(value=>{const candidates=family.filter(x=>storageKey(x.storage)===storageKey(value));const target=candidates.find(x=>normalizeSearch(x.color)===normalizeSearch(p.color))||candidates[0];return {value,product:target};}).filter(x=>!!x.product);}
export function colorVariants(products:Product[],p:Product){const family=productFamily(products,p).filter(x=>storageKey(x.storage)===storageKey(p.storage));const unique=new Map<string,Product>();for(const x of [p,...family]){const key=normalizeSearch(x.color);if(key&&!unique.has(key))unique.set(key,x);}return [...unique.values()].sort((a,b)=>a.color.localeCompare(b.color));}
