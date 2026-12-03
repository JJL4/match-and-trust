import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {directory, rankProviders} from '../src/attorneyDirectory.js';
import {preferenceOptions,cleanAnswers,cleanSaved} from '../src/journey.js';
import {initialStudy,nextStudy,studyPayload} from '../src/remoteStudyState.js';
const added=JSON.parse(readFileSync(new URL('../provider-additions.json',import.meta.url),'utf8'));
const providers=[...directory,...added];
assert.equal(providers.length,37);
assert.equal(new Set(providers.map(p=>p.id)).size,37);
let combinations=0, exact=0;
for(const issue of preferenceOptions.issue)for(const borough of preferenceOptions.borough)for(const language of preferenceOptions.language)for(const budget of preferenceOptions.budget)for(const format of preferenceOptions.format){
 const a={issue,borough,language,budget,format}; const results=rankProviders(a,providers).slice(0,3);
 assert.equal(results.length,3);assert.equal(new Set(results.map(p=>p.id)).size,3);assert.ok(results.every(p=>p.id.startsWith('real-')&&p.issueStatus!=='Issue not listed'));
 if(results.some(p=>p.exact))exact++;combinations++;
}
assert.deepEqual(rankProviders({},[]),[]);
assert.deepEqual(cleanAnswers({issue:'Security deposit',borough:'invalid',budget:'0',junk:2}),{issue:'Security deposit',budget:'0'});
assert.deepEqual(cleanAnswers(null),{});assert.deepEqual(cleanSaved(['real-amy-chen','real-amy-chen','demo-a',null]),['real-amy-chen']);
let s=initialStudy('test-token');const apply=(type,value)=>{s=nextStudy(s,type,value)};
apply('offer','more');assert.equal(s.revision,1);
apply('intake_start');apply('intake_complete',['real-a','real-b','real-c']);apply('save','real-a');apply('save','real-b');apply('save','real-outside');assert.equal(studyPayload(s).p_saved,2);
apply('offer','more');const rev=s.revision;apply('offer','more');assert.equal(s.revision,rev);apply('unsave','real-b');assert.equal(studyPayload(s).p_saved,1);apply('finish');const finished=s;apply('save','real-c');assert.equal(s,finished);
assert.deepEqual(Object.keys(studyPayload(s)).sort(),['p_token','p_revision','p_started','p_completed','p_shown','p_saved','p_more','p_client','p_pack','p_review','p_finished'].sort());
console.log(`PASS: ${combinations} questionnaire combinations; ${exact} documented private-practice fits; 37 distinct seed providers. PASS: empty catalog, persisted preferences, saved IDs, study state and payload.`);
