'use strict';
function resolveNotices(list) {
  const history = [...list].sort((a,b) => Number(b.official)-Number(a.official)
    || b.issued.localeCompare(a.issued));
  const first = history[0];
  if (!first) return {history, state:'No notices'};
  const same = history.filter(n => n.official === first.official && n.issued === first.issued);
  const conflict = same.some(n => n.cancel !== first.cancel ||
    (!n.cancel && (n.start !== first.start || n.place !== first.place)));
  const state = conflict ? 'Conflicting notices' : !first.official ? 'Unverified'
    : first.cancel ? 'Cancelled' : 'Confirmed';
  return {history, first, state, warning:history.some(n => !n.official && n.issued > first.issued)};
}
function calendar(list, id) {
  const {state, first:n, warning} = resolveNotices(list);
  if (state !== 'Confirmed' || warning) throw new Error('Review required');
  const clean = s => s.replaceAll('\\','\\\\').replace(/\r?\n/g,'\\n').replace(/[,;]/g,'\\$&');
  const stamp = new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//StillValid//EN','BEGIN:VEVENT',
    'UID:'+id+'@stillvalid.local','DTSTAMP:'+stamp,'DTSTART:'+n.start.replace(/[-:]/g,'')+'00',
    'SUMMARY:'+clean(n.title),'LOCATION:'+clean(n.place),'END:VEVENT','END:VCALENDAR',''].join('\r\n');
}
if (typeof module !== 'undefined') module.exports = {resolveNotices,calendar};
