import {getStore} from '@netlify/blobs';
import crypto from 'node:crypto';
import push from 'web-push';
const reply=(v,status=200)=>Response.json(v,{status,headers:{'Cache-Control':'no-store'}});
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
export default async req=>{try{
const db=getStore({name:'care',consistency:'strong'}), u=new URL(req.url), action=u.searchParams.get('action');
if(req.method==='GET'&&action==='key')return reply({key:process.env.VAPID_PUBLIC_KEY||''});
if(req.method==='GET'&&action==='content')return reply(await db.get('content',{type:'json'})||null);
if(req.method!=='POST'||req.headers.get('origin')!==u.origin)return reply({error:'Forbidden'},403);
const b=await req.json();
if(action==='login'||action==='content'){const secret=process.env.ADMIN_PASSWORD;if(!secret||typeof b.password!=='string'||!crypto.timingSafeEqual(Buffer.from(hash(secret)),Buffer.from(hash(b.password))))return reply({error:'登入失敗'},403);if(action==='content'){if(!b.content||JSON.stringify(b.content).length>200000)return reply({error:'Invalid content'},400);await db.setJSON('content',b.content)}return reply({ok:true});}
if(!/^[a-f0-9]{64}$/.test(b.token||''))return reply({error:'Invalid token'},400);
const key='device/'+hash(b.token);
if(action==='stop'){await db.delete(key);return reply({ok:true})}
if(action==='subscribe'||action==='test'){
const s=b.subscription; const endpoint=new URL(s.endpoint);if(endpoint.protocol!=='https:'||!['fcm.googleapis.com','updates.push.services.mozilla.com','web.push.apple.com','wns.windows.com'].some(h=>endpoint.hostname===h||endpoint.hostname.endsWith('.'+h)))return reply({error:'Unsupported endpoint'},400);
if(!s.keys?.p256dh||!s.keys?.auth)return reply({error:'Invalid subscription'},400);
if(action==='test'){push.setVapidDetails(process.env.VAPID_SUBJECT,process.env.VAPID_PUBLIC_KEY,process.env.VAPID_PRIVATE_KEY);await push.sendNotification(s,JSON.stringify({test:true}),{TTL:60});return reply({ok:true})}
const times=[...new Set(b.times||[])];if(times.length>48||times.some(t=>!/^([01]\d|2[0-3]):[0-5]\d$/.test(t)))return reply({error:'Invalid times'},400);
await db.setJSON(key,{subscription:s,times,expires:Date.now()+30*86400000});return reply({ok:true});}
return reply({error:'Unknown action'},400);
}catch(e){return reply({error:'服務暫時無法使用'},500)}};
