import {TRAIN_API,runningLines,parseTrains,summarizeTrains,delayLabel} from './trains.mjs';
const $=x=>document.getElementById(x);
const fmt=new Intl.DateTimeFormat('ja-JP',{timeZone:'Asia/Tokyo',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
const names=Object.fromEntries(runningLines.map(x=>[x.key,x]));
let rows=[],pending=false,failed=false,received=false,requestedAt=0,more=false,signature='';
const make=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;if(cls)e.className=cls;return e;};
for(const o of runningLines)$('train-filter').add(new Option(o.name,o.key));
function render(){
 const x=summarizeTrains(rows,Date.now(),$('train-filter').value);
 const msg=pending?'列車データを取得中':failed?'更新できません。表示は有効期限内の前回データのみです。':!received?'列車データは未確認':!x.total?'現在有効な列車データなし':!x.known?'遅れの秒数が配信されていません':x.delayed.length?'配信中の列車に遅れあり':'遅れの値が正の列車は見つかりません';
 if($('train-state').textContent!==msg)$('train-state').textContent=msg;
 $('train-counters').textContent='遅れあり '+x.delayed.length+' / 遅れ値あり '+x.known+' / 取得列車 '+x.total;
 $('train-time').textContent=x.issued?'最新配信 '+fmt.format(x.issued)+' JST' : (x.stale?'期限切れのデータは集計対象外':'');
 const key=JSON.stringify([more,x.delayed]);if(signature===key)return;signature=key;
 const entries=(more?x.delayed:x.delayed.slice(0,8)).map(t=>{
  const l=names[t.line],el=make('li',null,'train-row');el.style.setProperty('--route',l.color);
  el.append(make('span',l.code,'train-line-code'),make('span',l.name+' ｜ '+t.number,'train-name'),make('strong',delayLabel(t.delay),'delay'));return el;
 });
 $('train-rows').replaceChildren(...entries);
 $('train-more').hidden=x.delayed.length<=8;$('train-more').textContent=more?'上位8件に戻す':'すべての遅れを見る（'+x.delayed.length+'件）';
}
async function refresh(){
 if(pending)return;requestedAt=Date.now();pending=true;render();
 const controller=new AbortController(),t=setTimeout(()=>controller.abort(),9000);
 try{const res=await fetch(TRAIN_API,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});
 if(!res.ok)throw Error('feed');rows=parseTrains(await res.json());failed=false;received=true;
 }catch{failed=true;}finally{clearTimeout(t);pending=false;render();}
}
$('reload').addEventListener('click',refresh);
$('train-filter').onchange=()=>{more=false;render();};
$('train-more').onclick=()=>{more=!more;render();};
setInterval(()=>{if(!document.hidden){if(Date.now()-requestedAt>=60000)refresh();else render();}},5000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){render();if(Date.now()-requestedAt>=60000)refresh();}});
refresh();
