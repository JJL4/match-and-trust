export function summarizeCloud(rows){
 const active=rows.filter(r=>!r.revoked), reached=active.filter(r=>r.reached_at||r.consented_at);
 const count=(key)=>reached.filter(r=>r[key]).length;
 return {issued:rows.length,revoked:rows.length-active.length,reached:reached.length,consented:count('consented_at'),started:count('intake_started'),completed:count('intake_completed'),saved:reached.filter(r=>r.intake_completed&&r.matches_saved>=2).length,more:count('more_clicked'),client:count('client_clicked'),pack:count('pack_clicked'),finished:count('finished'),unused:active.length-reached.length};
}
export function pct(n,d){return d?`${(100*n/d).toFixed(1)}%`:'—';}
export function targets(kind){return kind==='intake'?{size:20,metrics:[['#5 Intake completion','completed',10],['#18 More matches','more',2],['#19 Former client','client',2],['#22 Case-prep pack','pack',2]]}:kind==='matching'?{size:10,metrics:[['#10 Saved two or more matches','saved',6]]}:null;}
const columns=['id','issued_at','expires_at','reached_at','consented_at','updated_at','revoked','intake_started','intake_completed','matches_shown','matches_saved','more_clicked','client_clicked','pack_clicked','finished'];
const cell=x=>`"${String(x??'').replace(/"/g,'""')}"`;
export function cloudCsv(rows,kind){return [['cohort_kind',...columns].join(','),...rows.map(r=>[kind,...columns.map(k=>r[k])].map(cell).join(','))].join('\r\n');}
