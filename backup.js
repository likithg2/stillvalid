'use strict';
function parseArchive(raw) {
  if (raw.length>3000000) throw new Error('Archive exceeds 3 MB');
  const rows=JSON.parse(raw);
  if (!Array.isArray(rows) || rows.length>2500) throw new Error('Expected a notice archive');
  const ids=new Set();
  const date=s=>typeof s==='string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(s)
    && Number.isFinite(Date.parse(s+'Z')) && new Date(s+'Z').toISOString().slice(0,16)===s;
  const valid=(s,n)=>typeof s==='string' && s.trim() && s.length<=n;
  return rows.map(({id,title,body,official,cancel,issued,start,place,source})=>{
    if(typeof id!=='string'||!(/^[0-9a-f-]{36}$/i.test(id))||ids.has(id)||
      !valid(title,90)||!valid(body,5000)||!valid(source,90)||!date(issued)||
      typeof official!=='boolean'||typeof cancel!=='boolean'||(!cancel&&(!date(start)||!valid(place,220))))
      throw new Error('Invalid or duplicate notice. No changes made.');
    ids.add(id);
    return {id,title,body,official,cancel,issued,source,...(cancel?{}:{start,place})};
  });
}
if(typeof module!=='undefined') module.exports=parseArchive;
