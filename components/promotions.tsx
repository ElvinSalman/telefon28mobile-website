"use client";
import {useEffect,useState} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {useText} from './hooks';
import {campaignStatus,type Campaign} from '@/lib/campaigns';

export function Promotions(){
 const {locale,t,link}=useText();
 const [items,setItems]=useState<Campaign[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(false),[now,setNow]=useState(0);
 useEffect(()=>{let alive=true;const refresh=async()=>{try{const response=await fetch('/api/campaigns',{cache:'no-store'});if(!response.ok)throw Error();const data=await response.json();if(alive){setItems(data.campaigns);setNow(Date.now());setError(false);}}catch{if(alive)setError(true);}finally{if(alive)setLoading(false);}};void refresh();const timer=setInterval(()=>void refresh(),15000);const visible=()=>{if(!document.hidden)void refresh();};document.addEventListener('visibilitychange',visible);return()=>{alive=false;clearInterval(timer);document.removeEventListener('visibilitychange',visible);};},[]);
 const eligible=items.filter(c=>campaignStatus(c,now)==='active');
 const title={az:'Kampaniyalar',ru:'Акции и специальные предложения',en:'Promotions and special offers'}[locale];
 const description={az:'Aktual kampaniyalar və xüsusi təkliflərlə tanış olun.',ru:'Ознакомьтесь с актуальными акциями и специальными предложениями.',en:'Explore our latest promotions and special offers.'}[locale];
 return <section className="wrap inner promotionsPage"><h1>{title}</h1><p>{description}</p>{loading?<p role="status">{t('configLoading')}</p>:error?<div className="box polishedEmpty" role="alert">{t('serviceUnavailable')}</div>:!eligible.length?<div className="box polishedEmpty"><p>{t('noPromo')}</p><Link className="button primary" href={link('catalog')}>{t('catalog')}</Link></div>:<div className="promotionListing">{eligible.map(c=>{const text=(v:Campaign['title'])=>v[locale]||v.az;const artwork=!!c.image_path&&!text(c.description)&&!text(c.cta);const href=c.destination.startsWith('/')&&!/^\/(az|ru|en)(\/|$)/.test(c.destination)?link(c.destination.slice(1)):c.destination;const image=c.image_path?<Image unoptimized src={process.env.NEXT_PUBLIC_SUPABASE_URL+'/storage/v1/object/public/campaign-images/'+c.image_path} alt={text(c.title)} width={1600} height={700}/>:null;return <article className="box promotionCard" key={c.id}>{artwork?<a href={href} aria-label={text(c.title)}>{image}</a>:<>{image}<div><h2>{text(c.title)}</h2>{text(c.description)&&<p>{text(c.description)}</p>}<a className="button primary" href={href}>{text(c.cta)||t('explore')}</a></div></>}{(c.starts_at||c.ends_at)&&<small>{[c.starts_at,c.ends_at].map(date=>date?new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeZone:'Asia/Baku'}).format(new Date(date)):'—').join(' → ')}</small>}</article>;})}</div>}</section>;
}
