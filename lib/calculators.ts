import {z} from 'zod';
import {localized} from './campaigns';
const text=z.string().trim().min(1).max(80).transform(s=>s.replace(/\s+/g,' '));
export const valuationInput=z.object({id:z.uuid().optional(),brand:text,model:text,storage:text,value:z.number().min(0).max(999999999).multipleOf(.01),active:z.boolean()});
export const creditInput=z.object({id:z.uuid().optional(),months:z.number().int().min(1).max(120),surcharge:z.number().min(0).max(500).multipleOf(.01),minimum:z.number().min(0).max(999999999).multipleOf(.01),maximum:z.number().min(0).max(999999999).multipleOf(.01).nullable(),conditions:localized,active:z.boolean()}).refine(v=>v.maximum==null||v.maximum>=v.minimum);
export type Valuation=z.infer<typeof valuationInput>&{id:string};
export type CreditTerm=z.infer<typeof creditInput>&{id:string};
export function creditEstimate(price:number,term:CreditTerm){if(!Number.isFinite(price)||price<=0||price>999999999||!term.active||!creditInput.safeParse(term).success||price<term.minimum||(term.maximum!=null&&price>term.maximum))return null;const cents=Math.round(Math.round(price*100)*(1+term.surcharge/100));return{total:cents/100,monthly:Math.round(cents/term.months)/100};}
export function tradeDifference(price:number,value:number){return Number.isFinite(price)&&Number.isFinite(value)&&price>=0&&value>=0?Math.max(0,Math.round((price-value)*100)/100):null;}
