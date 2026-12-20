import {API,lines,ingest,classify} from './data.mjs';
const $=x=>document.getElementById(x), fmt=new Intl.DateTimeFormat('ja-JP',{timeZone:'Asia/Tokyo',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const time=t=>fmt.format(t), every=60000;
const label={alert:'△ 公式の運行情報あり',clear:'○ 15分以上の遅延なし',stale:'― データ期限切れ・時刻不明',missing:'― 現在の情報を確認できません'};
const focusKey='tokyo-rail:favorites:1';
let report={},favorite=new Set(),filter='all',pending=false,failed=false,doneAt=0,attempted=0,signature='';
try{const a=JSON.parse(localStorage.getItem(focusKey)||'[]');if(Array.isArray(a))favorite=new Set(a.filter(x=>lines.some(l=>l.key===x)))}catch{}
function make(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e;}
function card(l,status){
 const r=report[l.key], e=make('article','route');e.dataset.state=status;e.id='route-'+l.key;e.style.setProperty('--route',l.color);
 const title=make('div','route-title'), star=make('button','star',favorite.has(l.key)?'★':'☆');
 star.type='button';star.setAttribute('aria-pressed',String(favorite.has(l.key)));star.setAttribute('aria-label',l.name+'をお気に入りにする');
 star.onclick=()=>{if(favorite.has(l.key))favorite.delete(l.key);else favorite.add(l.key);
  try{localStorage.setItem(focusKey,JSON.stringify([...favorite]))}catch{}
  render(true);document.querySelector('#route-'+l.key+' .star')?.focus();};
 title.append(make('span','code',l.code),make('h3','',l.name),star);
 const meta=make('div','route-meta'), link=make('a','','交通局の公式情報 ↗');link.href=l.official;
 meta.append(make('span','',r?'配信 '+time(r.issued)+' JST':'配信時刻なし'),link);
 const detail=make('p','',status==='stale'?'前回の発表：'+r.msg:(r?.msg??'公式ページで最新情報を確認できます。'));
 e.append(title,make('div','state',label[status]),detail,meta);return e;
}
function render(force=false){
 const now=Date.now(), by=lines.map(l=>[l,classify(report[l.key],now)]);
 const a=by.filter(([,s])=>s==='alert').length,c=by.filter(([,s])=>s==='clear').length, known=a+c, u=by.length-known;
 $('alert-count').textContent=known?String(a):'—';$('clear-count').textContent=known?String(c):'—';$('unknown-count').textContent=u;
 const message=pending?'運行情報を取得中':failed?'更新できません。公式情報もご確認ください':!known?'現在有効な運行情報は未確認':u?'一部路線の最新情報は未確認':'都営6路線の運行情報を取得済み';
 $('connection').textContent=message;$('connection').parentElement.parentElement.dataset.warning=String(failed||(!pending&&u>0));
 $('timestamp').textContent=doneAt?'取得 '+time(doneAt)+' JST ｜ 表示中は約1分おきに更新':'取得時刻：—';
 const key=JSON.stringify([filter,by.map(([l,s])=>[l.key,s,report[l.key]?.issued,report[l.key]?.msg]),[...favorite]]);
 if(!force&&key===signature)return;signature=key;
 const priority={alert:0,stale:1,missing:1,clear:2};
 by.sort(([l,s],[m,t])=>priority[s]-priority[t]||Number(favorite.has(m.key))-Number(favorite.has(l.key)));
 const shown=by.filter(([l,s])=>filter==='all'||(filter==='alert'&&s==='alert')||(filter==='star'&&favorite.has(l.key)));
 const empty=filter==='star'?'各路線の☆でお気に入りに登録できます。':!known?'現在の運行情報を確認できません。':'取得できた路線に表示対象のお知らせはありません。';
 $('routes').replaceChildren(...(shown.length?shown.map(([l,s])=>card(l,s)):[make('p','empty',empty)]));
}
async function refresh(){
 if(pending)return;
 attempted=Date.now();pending=true;$('reload').disabled=true;render();
 const ctl=new AbortController(), timer=setTimeout(()=>ctl.abort(),9000);
 try{
  const res=await fetch(API,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:ctl.signal});
  if(!res.ok)throw new Error('status '+res.status);
  report=ingest(await res.json());doneAt=Date.now();failed=false;
 }catch{failed=true;}finally{clearTimeout(timer);pending=false;$('reload').disabled=false;render();}
}
$('reload').onclick=refresh;
for(const b of document.querySelectorAll('[data-filter]'))b.onclick=()=>{
 filter=b.dataset.filter;for(const v of document.querySelectorAll('[data-filter]'))v.setAttribute('aria-pressed',String(b===v));render();
};
setInterval(()=>{if(!document.hidden){if(Date.now()-attempted>=every)refresh();else render();}},5000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){render();if(Date.now()-attempted>=every)refresh();}});
window.addEventListener('online',()=>{if(!document.hidden)refresh();});
refresh();
