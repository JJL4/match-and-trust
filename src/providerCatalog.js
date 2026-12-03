import { createClient } from '@supabase/supabase-js';
import { remoteConfigured } from './remoteStudy.js';
import { directory } from './attorneyDirectory.js';
export const catalogClient = remoteConfigured ? createClient(import.meta.env.VITE_SUPABASE_URL,import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:'mt-public-catalog'}}) : null;
export const kinds=['Private practice','Legal aid','Referral service','Legal advice hotline'];
export function fromRow(r){return {id:r.id,name:r.name,kind:r.kind,area:r.area,coverage:r.coverage,issues:r.issues,languages:r.languages,feeMax:r.fee_max,feeText:r.fee_text,scope:r.scope,source:r.source,contact:r.contact,formats:r.formats,note:r.note,extraSource:r.extra_source||'',phone:r.phone||'',general:r.general,interpreter:r.interpreter,sourceCheckedOn:r.source_checked_on,registrationName:r.registration_name||'',registrationStatus:r.registration_status||'',registrationCheckedOn:r.registration_checked_on||'',registrationSource:r.registration_source||'',active:r.active};}
export const toRow=d=>({id:d.id,name:d.name.trim(),kind:d.kind,area:d.area.trim(),coverage:d.coverage,issues:d.issues,languages:d.languages,fee_max:d.feeMax===null||d.feeMax===''?null:Number(d.feeMax),fee_text:d.feeText.trim(),scope:d.scope.trim(),source:d.source.trim(),contact:d.contact.trim(),formats:d.formats,note:d.note.trim(),extra_source:d.extraSource?.trim()||null,phone:d.phone?.trim()||null,general:!!d.general,interpreter:!!d.interpreter,source_checked_on:d.sourceCheckedOn,registration_name:d.registrationName?.trim()||null,registration_status:d.registrationStatus||null,registration_checked_on:d.registrationCheckedOn||null,registration_source:d.registrationSource?.trim()||null,active:!!d.active});
export function bundledCatalog(){return directory.map(d=>({...d,active:true,sourceCheckedOn:'2026-12-02'}));}
export async function getCatalog(){
 if(!catalogClient)return {providers:bundledCatalog(),mode:'bundled'};
 const rows=[];let start=0;const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),15000);
 try{
 while(true){const {data,error}=await catalogClient.from('mt_providers').select('*').eq('active',true).order('id').range(start,start+499).abortSignal(controller.signal);if(error){if(['42P01','PGRST205'].includes(error.code))return {providers:bundledCatalog(),mode:'setup'};throw new Error(error.message);}rows.push(...data);if(data.length<500)break;start+=500;}
 return {providers:rows.map(fromRow),mode:'cloud'};
 }finally{clearTimeout(timeout);}
}
