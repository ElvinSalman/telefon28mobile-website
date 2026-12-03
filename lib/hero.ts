import {z} from 'zod';
import {localized,destination} from './campaigns';
import type {Product} from '@/data/products';
export const heroInput=z.object({id:z.uuid().optional(),product_id:z.uuid().nullable(),title:localized,description:localized,cta:localized,destination,active:z.boolean(),starts_at:z.iso.datetime({offset:true}).nullable(),ends_at:z.iso.datetime({offset:true}).nullable(),sort_order:z.number().int().min(0).max(100000)}).refine(x=>!x.starts_at||!x.ends_at||Date.parse(x.ends_at)>Date.parse(x.starts_at));
export type HeroSlide=z.infer<typeof heroInput>&{id:string;image_path:string|null};
export function eligibleSlides(slides:HeroSlide[],products:Product[]){return slides.filter(s=>s.active&&(s.product_id?products.some(p=>p.id===s.product_id&&(s.image_path||p.images?.length)):!!s.image_path));}
