import test from 'node:test';
import assert from 'node:assert/strict';
import {parseTrains,summarizeTrains,delayLabel} from '../docs/trains.mjs';
const issued='2026-12-20T11:35:00+09:00',now=Date.parse('2026-12-20T11:36:00+09:00');
const row=(id,delay,extra={})=>({'odpt:operator':'odpt.Operator:Toei','odpt:railway':'odpt.Railway:Toei.Asakusa','odpt:trainNumber':id,'owl:sameAs':id,'dc:date':issued,'dct:valid':'2026-12-20T11:40:00+09:00','odpt:delay':delay,...extra});
test('positive seconds only, separate unknown from zero, largest first',()=>{
 const s=summarizeTrains(parseTrains([row('a',180),row('b',0),row('c',undefined),row('d',90),row('e',-1)]),now);
 assert.deepEqual([s.total,s.known,s.delayed.map(x=>x.id)],[5,3,['a','d']]);
 assert.equal(delayLabel(90),'1分30秒');
});
test('missing lines, expiry and duplicate IDs are not miscounted',()=>{
 const q=parseTrains([row('a',60),row('a',180,{'dc:date':'2026-12-20T11:36:00+09:00'}),row('x',10,{'odpt:railway':'odpt.Railway:Toei.NipporiToneri'}),row('stale',30,{'dct:valid':issued})]);
 const s=summarizeTrains(q,now,'Asakusa');
 assert.equal(s.total,1);assert.equal(s.delayed[0].delay,180);assert.equal(s.stale,1);
 assert.equal(summarizeTrains(q,now,'Oedo').total,0);
});
test('empty records do not report no delays',()=>{
 assert.equal(summarizeTrains(parseTrains([]),now).total,0);
 assert.throws(()=>parseTrains({error:'bad data'}));
});
