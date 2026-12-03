"use client";
import {useEffect,useState} from 'react';
import Image from 'next/image';
import {useText} from './hooks';
import {campaignStatus,type Campaign} from '@/lib/campaigns';
export function Campaigns(){
 const {t,locale,link}=useText();const [items,setItems]=useState<Campaign[]>([]);const [index,setIndex]=useState(0);const [now,setNow]=useState(0);
 useEffect(()=>{let cancelled=false;const refresh=async()=>{setNow(Date.now());try{const r=await fetch('/api/campaigns',{cache:'no-store'});if(r.ok){const data=await r.json();if(!cancelled)setItems(data.campaigns);}}catch{}};void refresh();const timer=setInterval(()=>void refresh(),15000);const visible=()=>{if(!document.hidden)void refresh();};document.addEventListener('visibilitychange',visible);return()=>{cancelled=true;clearInterval(timer);document.removeEventListener('visibilitychange',visible);};},[]);
 const eligible=items.filter(c=>campaignStatus(c,now)==='active');const current=eligible[index%eligible.length];if(!current)return null;
 const text=(v:Campaign['title'])=>v[locale]||v.az;const href=current.destination.startsWith('/')&&!/^\/(az|ru|en)(\/|$)/.test(current.destination)?link(current.destination.slice(1)):current.destination;
 return <section className="wrap campaignSection" aria-label={t('campaigns')}><article className="campaignBanner">
 {current.image_path&&<Image unoptimized src={process.env.NEXT_PUBLIC_SUPABASE_URL+'/storage/v1/object/public/campaign-images/'+current.image_path} alt={text(current.title)} width={1600} height={700}/>}
 <div><span className="kicker">{t('campaigns')}</span><h2>{text(current.title)}</h2><p>{text(current.description)}</p><a className="button primary" href={href}>{text(current.cta)||t('explore')}</a></div></article>
 {eligible.length>1&&<nav className="campaignControls" aria-label={t('campaigns')}><button className="button outline" onClick={()=>setIndex((index+eligible.length-1)%eligible.length)}>{t('previous')}</button><span>{index%eligible.length+1} / {eligible.length}</span><button className="button outline" onClick={()=>setIndex((index+1)%eligible.length)}>{t('next')}</button></nav>}</section>;
}
