"use client";
import type {Product} from '@/data/products';
import Link from 'next/link';
import {storageKey} from '@/lib/selection-options';
import {storageVariants,colorVariants} from '@/lib/product-variants';
import {useInventory} from './inventory';
import {useText} from './hooks';
export function ProductVariants({product,onSelect}:{product:Product;onSelect?:(p:Product)=>void}){const {products}=useInventory();const {t,link}=useText();const storage=storageVariants(products,product),colors=colorVariants(products,product);return <div className="productVariants">{[{label:t('storage'),rows:storage.map(o=>({label:o.value,product:o.product,selected:storageKey(o.value)===storageKey(product.storage)}))},{label:t('color'),rows:colors.map(p=>({label:p.color,product:p,selected:p.color.trim().toLowerCase()===product.color.trim().toLowerCase()}))}].filter(group=>group.rows.length>0).map(group=><fieldset key={group.label}><legend>{group.label}</legend><div className="variantChoices">{group.rows.map(row=>onSelect?<button type="button" key={row.label} aria-pressed={row.selected} onClick={()=>onSelect(row.product)}>{row.label}</button>:<Link key={row.label} href={link('products/'+row.product.slug)} aria-current={row.selected?'true':undefined} title={[row.product.storage,row.product.color].filter(Boolean).join(' · ')}>{row.label}</Link>)}</div></fieldset>)}</div>;}
