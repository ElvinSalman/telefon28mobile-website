import {cleanCampaignImages} from "@/lib/campaign-image-cleanup";
import {adminDb} from '@/lib/db';
import {sameOrigin,body} from '@/lib/ingest';
import {campaignInput} from '@/lib/campaigns';
import {z} from 'zod';
import sharp from 'sharp';
import {databaseError} from '@/lib/admin-errors';
export async function GET(){const db=await adminDb();if(!db)return new Response(null,{status:403});const r=await db.from('campaigns').select('*').order('sort_order').order('id');return Response.json({campaigns:r.data||[]},{status:r.error?503:200,headers:{'Cache-Control':'no-store'}});}
export async function POST(req:Request){
 const db=await adminDb();if(!db||!sameOrigin(req))return new Response(null,{status:403});
 try {
  if(req.headers.get('content-type')?.includes('multipart/form-data')){
   if(Number(req.headers.get('content-length'))>5000000)return new Response(null,{status:413});
   const form=await req.formData();const id=z.uuid().parse(form.get('id'));const file=form.get('file');if(!(file instanceof File)||file.size>4194304)throw Error('image');
   const before=await db.from('campaigns').select('image_path').eq('id',id).single();if(before.error)throw Error('missing');
   const bytes=await sharp(Buffer.from(await file.arrayBuffer()),{limitInputPixels:25000000}).rotate().resize({width:2000,height:1200,fit:'inside',withoutEnlargement:true}).webp({quality:88}).toBuffer();
   const path=id+'/'+crypto.randomUUID()+'.webp';const bucket=db.storage.from('campaign-images');const upload=await bucket.upload(path,bytes,{contentType:'image/webp'});if(upload.error)throw Error('upload');
   let change=db.from('campaigns').update({image_path:path}).eq('id',id);change=before.data.image_path?change.eq('image_path',before.data.image_path):change.is('image_path',null);
   const saved=await change.select('id').single();if(saved.error){await bucket.remove([path]);throw Error('conflict');}
   const cleanupPending=!(await cleanCampaignImages(db));
   return Response.json({ok:true,cleanupPending});
  }
  const a=await body(req,30000);
  if(a.op==='cleanup')return Response.json({ok:true,cleanupPending:!(await cleanCampaignImages(db))});
  if(a.op==='delete'){
   const id=z.uuid().parse(a.id);const old=await db.from('campaigns').select('image_path').eq('id',id).single();if(old.error)throw Error('missing');
   const r=await db.from('campaigns').delete().eq('id',id).select('id').single();if(r.error)throw Error('delete');
   const cleanupPending=!(await cleanCampaignImages(db));return Response.json({ok:true,cleanupPending});
  }
  const record=campaignInput.parse(a);const r=record.id?await db.from('campaigns').update(record).eq('id',record.id).select('*').single():await db.from('campaigns').insert(record).select('*').single();
  if(r.error)return databaseError(r.error);return Response.json({campaign:r.data});
 }catch(e){console.warn(JSON.stringify({scope:'admin-media',code:e instanceof z.ZodError?'VALIDATION':e instanceof Error?e.message:'UNKNOWN'}));return Response.json({error:'INVALID_REQUEST'},{status:422});}
}
