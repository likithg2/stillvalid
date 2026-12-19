'use strict';
const el = id => document.getElementById(id);
const form = el('notice'), f = form.elements;
const key = 'stillvalid.1';
let snapshot=localStorage.getItem(key) || '[]';
let data=[];
try { data=parseArchive(snapshot); }
catch { alert('Cannot read the saved archive. Download a backup before restoring.'); }
window.addEventListener('storage', e=>{
  if(e.key===key) el('sync').textContent='Updated in another tab. Reload before changing or exporting.';
});
function save(rows, title) {
  if ((localStorage.getItem(key)||'[]')!==snapshot) {
    alert('The archive changed in another tab. Reload to avoid overwriting changes.');
    return false;
  }
  try {
    const next=JSON.stringify(rows);
    const validated=parseArchive(next);
    localStorage.setItem(key,next);
    data=validated;
    snapshot=next;
  } catch(error) {
    alert('Save failed. Check fields or available storage. '+error.message);
    return false;
  }
  render(title);
  return true;
}
function add(parent, tag, text) {
  const item = document.createElement(tag);
  item.textContent = text;
  parent.append(item);
  return item;
}
const time = s => s.replace('T',' · ');
function overview() {
  const query=el('find').value.toLowerCase().trim();
  const panel=el('overview');
  panel.replaceChildren();
  const groups=new Map();
  for(const row of data) {
    if(!groups.has(row.title)) groups.set(row.title,[]);
    groups.get(row.title).push(row);
  }
  for(const [name,rows] of groups) {
    if(!rows.some(r=>[r.title,r.source,r.body,r.place,r.start].join(' ').toLowerCase().includes(query))) continue;
    const {first,state,warning}=resolveNotices(rows);
    const card=add(panel,'button',name);
    const badge=add(card,'small',warning?'Needs review':state);
    if(state==='Confirmed'&&!warning) {
      badge.className='ok';
      badge.textContent+=' · '+first.start.slice(0,10);
    }
    if(name===el('events').value) card.className='chosen';
    card.onclick=()=>render(name);
  }
  if(!panel.childElementCount && query) add(panel,'p','No matches. Clear the search to see all events.');
}
el('find').oninput=overview;
el('new').onclick=()=>{
  form.reset();
  setCancel();
  f.title.focus();
};
function render(title) {
  const names = [...new Set(data.map(n => n.title))];
  for (const id of ['events','names']) el(id).replaceChildren(...names.map(s=>new Option(s,s)));
  if (names.includes(title)) el('events').value = title;
  overview();
  const chosen = el('events').value;
  const list = data.filter(n=>n.title===chosen);
  const {first,history,state,warning} = resolveNotices(list);
  const result = el('result'), log = el('historyList');
  result.replaceChildren();
  log.replaceChildren();
  if (!first) return add(result,'p','Add a notice or try the sample to compare revisions.');
  const panel = add(result,'aside','');
  add(panel,'small',warning ? 'NEWER FORWARD · VERIFY BEFORE USE' : state.toUpperCase());
  if (!first.cancel && state !== 'Conflicting notices') {
    add(panel,'h2',time(first.start));
    add(panel,'p',first.place);
  }
  if (state==='Confirmed' && !warning) {
    add(panel,'button','Export calendar').onclick = () => {
      if(localStorage.getItem(key)!==snapshot) return alert('Reload before exporting.');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([calendar(list,list[0].id)],{type:'text/calendar'}));
      a.download = 'event.ics';
      a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),5000);
    };
  } else add(panel,'p','Calendar export paused.');
  add(result,'button','Add update').onclick = () => {
    form.reset();
    setCancel();
    f.title.value = chosen;
    f.body.focus();
  };
  for (const n of history) {
    const card = add(log,'article','');
    add(card,'small',(n.official?'Official':'Unverified')+' · '+time(n.issued));
    add(card,'h3',n.source);
    add(card,'p',n.cancel?'Cancelled':time(n.start)+' / '+n.place);
    add(card,'p',n.body);
    const del = add(card,'button','Remove');
    del.className = 'secondary';
    del.onclick = () => {
      if (confirm('Remove this notice and recalculate the schedule?')) save(data.filter(x=>x.id!==n.id),chosen);
    };
  }
}
function setCancel() {
  f.start.disabled = f.place.disabled = f.cancel.checked;
}
f.cancel.onchange = setCancel;
el('events').onchange = e => render(e.target.value);
el('suggest').onclick = () => {
  const dates = f.body.value.match(/\b\d{4}-\d\d-\d\d[ T]\d\d:\d\d\b/g) || [];
  const place = f.body.value.match(/(?:room|hall|venue)\s*:?\s*[\w-]+/gi) || [];
  if (dates.length===1) f.start.value = dates[0].replace(' ','T');
  if (place.length===1) f.place.value = place[0];
  el('hint').textContent = 'Check all fields. Only a single YYYY-MM-DD HH:MM and a single room label can be suggested.';
};
form.onsubmit = e => {
  e.preventDefault();
  const item = Object.fromEntries(new FormData(form));
  item.id = crypto.randomUUID();
  item.title = item.title.trim();
  item.official = f.official.checked;
  item.cancel = f.cancel.checked;
  if (!save([...data,item],item.title)) return;
  form.reset();
  setCancel();
  el('hint').textContent = '';
};
el('demo').onclick = () => {
  const title = 'Demo · Design lab';
  if (data.some(n=>n.title===title)) return render(title);
  const sample = ['Room A','Hall B'].map((place,i)=>({
    title, id:crypto.randomUUID(), issued:'2027-01-01T1'+i+':00', source:'Lab desk',
    official:true, cancel:false, start:'2027-01-02T14:00', place, body:'Design lab at 2pm in '+place
  }));
  save([...data,...sample],title);
};
el('backup').onclick=()=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([snapshot],{type:'application/json'}));
  a.download='stillvalid-'+new Date().toISOString().slice(0,10)+'.json';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),5000);
};
el('restore').onchange=async e=>{
  try {
    const file=e.target.files[0];
    if(!file) return;
    if(file.size>3000000) throw new Error('File exceeds 3 MB');
    const rows=parseArchive(await file.text());
    if(confirm('Replace all saved notices with '+rows.length+' notices? Only restore your own trusted backups.')) save(rows);
  } catch(error) { alert('Archive rejected. '+error.message); }
  finally { e.target.value=''; }
};
render();
