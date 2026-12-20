import {lines} from './data.mjs';
export const TRAIN_API='https://api-public.odpt.org/api/v4/odpt:Train?odpt:operator=odpt.Operator:Toei';
export const runningLines=lines.filter(l=>l.key!=='NipporiToneri');
const date=s=>typeof s==='string'&&/(?:Z|[+-]\d\d:\d\d)$/.test(s)?Date.parse(s):NaN;
export function parseTrains(payload){
 if(!Array.isArray(payload))throw new TypeError('Invalid train feed');
 const accepted=new Map();
 for(const row of payload){
  if(row?.['odpt:operator']!=='odpt.Operator:Toei')continue;
  const line=runningLines.find(x=>'odpt.Railway:Toei.'+x.key===row['odpt:railway']);
  const id=row['owl:sameAs'],number=row['odpt:trainNumber'],issued=date(row['dc:date']),expires=date(row['dct:valid']);
  if(!line||typeof id!=='string'||!id||!Number.isFinite(issued))continue;
  const n=row['odpt:delay'], delay=Number.isSafeInteger(n)&&n>=0?n:null;
  if((accepted.get(id)?.issued??-Infinity)>=issued)continue;
  accepted.set(id,{id,line:line.key,number:typeof number==='string'&&number?number:'—',delay,issued,valid:Number.isFinite(expires)?expires:issued+300000});
 }
 return [...accepted.values()];
}
export function summarizeTrains(rows,now,filter='all'){
 const scoped=rows.filter(x=>filter==='all'||x.line===filter);
 const current=scoped.filter(x=>x.issued<=now+120000&&x.valid>now);
 const known=current.filter(x=>x.delay!==null);
 const delayed=known.filter(x=>x.delay>0).sort((a,b)=>b.delay-a.delay||b.issued-a.issued||a.id.localeCompare(b.id));
 return {total:current.length,known:known.length,delayed,stale:scoped.length-current.length,issued:current.length?Math.max(...current.map(x=>x.issued)):0};
}
export function delayLabel(n){const m=Math.floor(n/60),s=n%60;return (m?m+'分':'')+(s||!m?s+'秒':'');}
