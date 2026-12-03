import {z} from 'zod';
export const localized=z.object({az:z.string().max(2000),ru:z.string().max(2000),en:z.string().max(2000)});
export const destination=z.string().max(1000).refine(s=>{
 if(s.startsWith('/')&&!s.startsWith('//')&&!/[\\\s\u0000-\u001f]/.test(s))return true;
 try {const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password;}catch{return false;}
});
export const campaignInput=z.object({id:z.uuid().optional(),title:localized.refine(x=>!!x.az.trim()),description:localized,cta:localized,destination,active:z.boolean(),starts_at:z.iso.datetime({offset:true}).nullable(),ends_at:z.iso.datetime({offset:true}).nullable(),sort_order:z.number().int().min(0).max(100000)}).refine(x=>!x.starts_at||!x.ends_at||Date.parse(x.ends_at)>Date.parse(x.starts_at));
export type Campaign=z.infer<typeof campaignInput>&{id:string;image_path:string|null};
export function campaignStatus(c:Pick<Campaign,'active'|'starts_at'|'ends_at'>,now=Date.now()) {return !c.active?'inactive':c.ends_at&&Date.parse(c.ends_at)<=now?'expired':c.starts_at&&Date.parse(c.starts_at)>now?'scheduled':'active';}
export function bakuInput(value:string|null){return value?new Date(Date.parse(value)+4*3600000).toISOString().slice(0,16):'';}
export function bakuTimestamp(value:string){return value?new Date(value+':00+04:00').toISOString():null;}
