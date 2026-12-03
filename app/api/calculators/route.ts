import {publicDb} from '@/lib/db';
export async function GET(){const db=publicDb();const [v,c]=await Promise.all([db.from('trade_valuations').select('*').order('brand').order('model').order('storage'),db.from('credit_terms').select('*').order('months')]);return Response.json({valuations:v.data||[],terms:c.data||[]},{status:v.error||c.error?503:200,headers:{'Cache-Control':'no-store'}});}
