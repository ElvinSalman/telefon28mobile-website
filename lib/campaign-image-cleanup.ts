import type {SupabaseClient} from '@supabase/supabase-js';
export async function cleanCampaignImages(db:SupabaseClient){
 const queue=await db.from('campaign_image_cleanup').select('path').limit(50);if(queue.error)return false;let complete=true;
 for(const {path} of queue.data){const refs=await db.from('campaigns').select('id').eq('image_path',path).limit(1);if(refs.error){complete=false;continue;}if(!refs.data.length){const removed=await db.storage.from('campaign-images').remove([path]);if(removed.error){complete=false;continue;}}const r=await db.from('campaign_image_cleanup').delete().eq('path',path);if(r.error)complete=false;}
 return complete;
}
