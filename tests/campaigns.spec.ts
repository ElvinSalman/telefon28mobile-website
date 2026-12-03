import {test,expect} from '@playwright/test';
import {campaignInput,campaignStatus,destination,bakuTimestamp,bakuInput} from '../lib/campaigns';
const empty={az:'',ru:'',en:''};
const c={title:{...empty,az:'Kampaniya'},description:empty,cta:empty,destination:'/catalog',active:true,starts_at:null,ends_at:null,sort_order:0};
test('campaign scheduling, validation and Baku timestamps',()=>{
 const now=Date.parse('2026-12-03T12:00:00Z');expect(campaignStatus(c,now)).toBe('active');expect(campaignStatus({...c,active:false},now)).toBe('inactive');expect(campaignStatus({...c,starts_at:'2026-12-04T12:00:00Z'},now)).toBe('scheduled');expect(campaignStatus({...c,ends_at:'2026-12-03T12:00:00Z'},now)).toBe('expired');
 expect(campaignInput.safeParse(c).success).toBe(true);expect(campaignInput.safeParse({...c,starts_at:'2026-12-04T12:00:00Z',ends_at:'2026-12-03T12:00:00Z'}).success).toBe(false);
 for(const url of ['javascript:alert(1)','//evil.example','/\\evil.example','https://user:pass@example.com'])expect(destination.safeParse(url).success).toBe(false);
 expect(bakuTimestamp('2026-12-03T16:00')).toBe('2026-12-03T12:00:00.000Z');expect(bakuInput('2026-12-03T12:00:00Z')).toBe('2026-12-03T16:00');
});
