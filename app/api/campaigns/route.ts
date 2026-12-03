import {publicDb} from '@/lib/db';
export async function GET(){const r=await publicDb().from('campaigns').select('*').order('sort_order').order('id');return Response.json({campaigns:r.data||[]},{status:r.error?503:200,headers:{'Cache-Control':'no-store'}});}
