const test=require('node:test');
const assert=require('node:assert/strict');
const parse=require('./backup');
const row={id:crypto.randomUUID(),title:'Lab',body:'A',official:true,cancel:false,
  issued:'2027-02-03T10:30',start:'2027-02-04T17:00',place:'C',source:'Office'};
test('round trip and reject corrupt imports',()=>{
  assert.deepEqual(parse(JSON.stringify([row])),[row]);
  for(const change of [{id:'x'},{issued:'2027-02-29T10:00'},{official:'true'},{place:' '}])
    assert.throws(()=>parse(JSON.stringify([{...row,...change}])));
  assert.throws(()=>parse(JSON.stringify([row,row])));
});
