import {test,expect} from '@playwright/test';
import {discountPercent} from '../lib/discount';
import {productInput} from '../lib/validation';
import {simpleColumns,parseSimpleSheet} from '../lib/simple-import';
test('discount validation and selling-price semantics',()=>{
 const base={name:'QA',slug:'qa',brand_id:'apple',category_id:'phone',price:1200};
 expect(productInput.parse(base).price).toBe(1200);
 expect(discountPercent(1200)).toBeNull();expect(discountPercent(1200,1500)).toBe(20);
 for(const previous of [-1,0,1100,1200,Infinity,NaN]) expect(productInput.safeParse({...base,compare_at_price:previous}).success).toBe(false);
 expect(productInput.parse({...base,compare_at_price:1500}).price).toBe(1200);
 expect(productInput.parse({...base,compare_at_price:null}).compare_at_price).toBeNull();
 expect(discountPercent(-1,1500)).toBeNull();expect(discountPercent(0,1500)).toBe(100);
 expect(simpleColumns).toHaveLength(6);expect(typeof parseSimpleSheet).toBe('function');
});
