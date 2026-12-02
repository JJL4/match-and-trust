import { createClient } from '@supabase/supabase-js';
import { initialStudy, nextStudy, studyPayload } from './remoteStudyState.js';
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
let client = null;
try { if (url?.startsWith('https://') && key?.startsWith('sb_publishable_')) client = createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}}); } catch { /* Local-only mode */ }
export const remoteConfigured = Boolean(client);
const storageKey = 'mt-remote-study-v1';
function load(){try{return JSON.parse(sessionStorage.getItem(storageKey)) || null;}catch{return null;}}
let state = load(), error = '', busy = false, queue = Promise.resolve();
let snapshot = {state,error,busy};
const listeners = new Set();
function publish(){snapshot={state,error,busy};listeners.forEach(f=>f());}
function store(){try{sessionStorage.setItem(storageKey,JSON.stringify(state));}catch{/* Current tab memory still works. */}publish();}
export const getRemoteSnapshot = () => snapshot;
export function subscribeRemote(fn){listeners.add(fn);return()=>listeners.delete(fn);}
export function remoteActive(){return Boolean(state && (!state.finished || state.synced < state.revision));}
async function send(s){
  if(!client)throw new Error('Cloud tracking is not configured.');
  const {data,error:err}=await client.rpc('mt_submit_study',studyPayload(s));
  if(err)throw new Error(err.message);
  if(data!==true)throw new Error('Study link is invalid, expired, already finished or out of sync. Contact the team.');
}
export async function beginRemote(token){
  if(!client || busy || remoteActive()) return false;
  if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(token)) {error='A valid individual study link is required.';publish();return false;}
  busy=true;error='';publish();
  const first=initialStudy(token);
  try {await send(first);state={...first,synced:1};store();return true;}
  catch(e){error=e.message;return false;}
  finally{busy=false;publish();}
}
export function syncRemote(){
  if(!state || state.synced>=state.revision)return queue;
  const pending={...state};
  queue=queue.catch(()=>{}).then(async()=>{
    if(!state || state.token!==pending.token || state.synced>=pending.revision)return;
    busy=true;publish();
    try{await send(pending);if(state?.token===pending.token){state={...state,synced:Math.max(state.synced,pending.revision)};error='';store();}}
    catch(e){error=e.message;}
    finally{busy=false;publish();}
  });
  return queue;
}
export function recordRemote(type,value){
  const next=nextStudy(state,type,value);
  if(next===state)return;
  state=next;store();void syncRemote();
}
export async function finishRemote(){recordRemote('finish');await syncRemote();}
