export const API='https://api-public.odpt.org/api/v4/odpt:TrainInformation?odpt:operator=odpt.Operator:Toei';
export const lines=[
 ['Asakusa','A','浅草線','#e85259','subway'],['Mita','I','三田線','#2674c9','subway'],
 ['Shinjuku','S','新宿線','#8ab728','subway'],['Oedo','E','大江戸線','#bd367e','subway'],
 ['Arakawa','SA','東京さくらトラム（都電荒川線）','#eea426','toden'],
 ['NipporiToneri','NT','日暮里・舎人ライナー','#d8537a','nippori_toneri']
].map(([key,code,name,color,path])=>({key,code,name,color,official:'https://www.kotsu.metro.tokyo.jp/'+path+'/schedule/'}));
const stamp=s=>typeof s==='string'&&/(Z|[+-]\d\d:\d\d)$/.test(s)?Date.parse(s):NaN;
export function ingest(data){
 if(!Array.isArray(data))throw new TypeError('Invalid feed');
 const found={};
 for(const r of data){
  if(r?.['odpt:operator']!=='odpt.Operator:Toei')continue;
  const line=lines.find(l=>r['odpt:railway']==='odpt.Railway:Toei.'+l.key);
  const msg=typeof r['odpt:trainInformationText']==='string'?r['odpt:trainInformationText']:r['odpt:trainInformationText']?.ja;
  const issued=stamp(r['dc:date']),valid=stamp(r['dct:valid']);
  if(!line||typeof msg!=='string'||!msg.trim()||!Number.isFinite(issued))continue;
  if(found[line.key]?.issued>=issued)continue;
  found[line.key]={msg:msg.trim(),issued,valid:Number.isFinite(valid)?valid:issued+5*60*1000};
 }
 if(!Object.keys(found).length)throw new TypeError('No supported live updates');
 return found;
}
export function classify(record,now){
 if(!record)return 'missing';
 if(record.valid<=now||record.issued>now+120000)return 'stale';
 const msg=record.msg.normalize('NFKC').replace(/\s/g,'');
 if(/^(?:現在[,、]?)?15分以上の遅延はありません[。.]?$/.test(msg))return 'clear';
 return 'alert';
}
