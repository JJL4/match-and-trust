import assert from 'node:assert/strict';
import {summarizeCloud,pct,targets,cloudCsv} from '../src/studyAnalytics.mjs';
const row=(id,props={})=>({id,revoked:false,matches_shown:0,matches_saved:0,...props});
const rows=[row('a'),row('b',{reached_at:'2026-12-02'}),row('c',{consented_at:'2026-12-02',intake_started:true,intake_completed:true,matches_shown:3,matches_saved:2,more_clicked:true,finished:true}),row('d',{revoked:true,consented_at:'2026-12-02',intake_completed:true,matches_saved:3,more_clicked:true}),row('e',{reached_at:'2026-12-02',consented_at:'2026-12-02',intake_started:true,intake_completed:true,matches_shown:3,matches_saved:1,client_clicked:true})];
assert.deepEqual(summarizeCloud(rows),{issued:5,revoked:1,reached:3,consented:2,started:2,completed:2,saved:1,more:1,client:1,pack:0,finished:1,unused:1});
assert.equal(pct(2,3),'66.7%');assert.equal(pct(0,0),'—');assert.equal(targets('practice'),null);assert.equal(targets('legacy'),null);assert.equal(targets('intake').size,20);assert.equal(targets('matching').metrics[0][2],6);
const csv=cloudCsv([row('a',{invite_token:'SECRET',email:'PRIVATE'})],'practice');assert.ok(!csv.includes('SECRET'));assert.ok(!csv.includes('PRIVATE'));assert.ok(csv.includes('"practice","a"'));assert.equal(summarizeCloud([]).reached,0);
console.log('PASS: cohort counts, exclusions, denominators, thresholds and token-free CSV');
