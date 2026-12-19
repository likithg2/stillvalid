const test = require('node:test');
const assert = require('node:assert/strict');
const {resolveNotices:r,calendar:c} = require('./rules');
const a = {official:true, issued:'2026-10-01T11:00',start:'2026-10-02T12:30',place:'Hall A',title:'Lab'};
const b = {...a,issued:'2026-10-01T12:00',place:'Hall B'};
test('order independent corrections',()=>assert.deepEqual(r([a,b]).first,r([b,a]).first));
test('conflicts block export',()=>assert.throws(()=>c([a,{...a,place:'C'}],'1')));
test('later cancellation',()=>assert.equal(r([a,{...b,cancel:true}]).state,'Cancelled'));
test('unverified cannot override',()=>{
  const pair=[a,{...b,official:false}];
  assert.equal(r(pair).first,a);
  assert.throws(()=>c(pair,'1'));
  assert.throws(()=>c(pair.slice(1),'1'));
});
test('calendar escapes field injection',()=>{
  const file=c([{...a,title:'Lab\nEND:VEVENT'}],'1');
  assert.ok(file.includes('DTSTART:20261002T123000'));
  assert.equal(file.split('\r\nEND:VEVENT').length,2);
});
