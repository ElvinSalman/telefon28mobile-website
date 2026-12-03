import {revalidatePath} from "next/cache";
import {cleanHeroImages} from "@/lib/hero-image-cleanup";
import {adminDb} from '@/lib/db';
import {sameOrigin,body} from '@/lib/ingest';
import {heroInput} from '@/lib/hero';
import {z} from 'zod';
import sharp from 'sharp';
import {databaseError} from '@/lib/admin-errors';
export async function GET(){const db=await adminDb();if(!db)return new Response(null,{status:403});const r=await db.from('hero_slides').select('*').order('sort_order').order('id');return Response.json({campaigns:r.data||[]},{status:r.error?503:200,headers:{'Cache-Control':'no-store'}});}
export async function POST(req:Request){const response=await mutate(req);if(response.ok)revalidatePath("/","layout");return response;}
async function mutate(req:Request){
 const db=await adminDb();if(!db||!sameOrigin(req))return new Response(null,{status:403});
 try {
  if(req.headers.get('content-type')?.includes('multipart/form-data')){
   if(Number(req.headers.get('content-length'))>5000000)return new Response(null,{status:413});
   const form=await req.formData();const id=z.uuid().parse(form.get('id'));const file=form.get('file');if(!(file instanceof File)||file.size>4194304)throw Error('image');
   const before=await db.from('hero_slides').select('image_path').eq('id',id).single();if(before.error)throw Error('missing');
   const bytes=await sharp(Buffer.from(await file.arrayBuffer()),{limitInputPixels:25000000}).rotate().resize({width:2000,height:1200,fit:'inside',withoutEnlargement:true}).webp({quality:88}).toBuffer();
   const path=id+'/'+crypto.randomUUID()+'.webp';const bucket=db.storage.from('hero-images');const upload=await bucket.upload(path,bytes,{contentType:'image/webp'});if(upload.error)throw Error('upload');
   let change=db.from('hero_slides').update({image_path:path}).eq('id',id);change=before.data.image_path?change.eq('image_path',before.data.image_path):change.is('image_path',null);
   const saved=await change.select('id').single();if(saved.error){await bucket.remove([path]);throw Error('conflict');}
   const cleanupPending=!(await cleanHeroImages(db));
   return Response.json({ok:true,cleanupPending});
  }
  const a=await body(req,30000);
  if(a.op==='product-toggle'){const v=z.object({product:z.uuid(),enabled:z.boolean()}).parse(a);const r=await db.rpc('shop_set_product_hero',v);return Response.json({ok:!r.error},{status:r.error?409:200});}
  if(a.op==='cleanup')return Response.json({ok:true,cleanupPending:!(await cleanHeroImages(db))});
  if(a.op==='delete'){
   const id=z.uuid().parse(a.id);const old=await db.from('hero_slides').select('image_path').eq('id',id).single();if(old.error)throw Error('missing');
   const r=await db.from('hero_slides').delete().eq('id',id).select('id').single();if(r.error)throw Error('delete');
   const cleanupPending=!(await cleanHeroImages(db));return Response.json({ok:true,cleanupPending});
  }
  const record=heroInput.parse(a);const r=record.id?await db.from('hero_slides').update(record).eq('id',record.id).select('*').single():await db.from('hero_slides').insert(record).select('*').single();
  if(r.error)return databaseError(r.error);return Response.json({campaign:r.data});
 }catch(e){console.warn(JSON.stringify({scope:'admin-media',code:e instanceof z.ZodError?'VALIDATION':e instanceof Error?e.message:'UNKNOWN'}));return Response.json({error:'INVALID_REQUEST'},{status:422});}
}
