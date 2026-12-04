import {createClient} from '@supabase/supabase-js';
import {remoteConfigured} from './remoteStudy.js';
import {catalogClient} from './providerCatalog.js';
export const clientReviewer = remoteConfigured ? createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:false,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'mt-client-reviewer-v1'}}) : null;
export async function reviewRpc(client,name,args={}) {if(!client)throw new Error('Supabase is not configured.'); const {data,error}=await client.rpc(name,args); if(error)throw new Error(error.message);return data;}
export const publishedReviews=id=>reviewRpc(catalogClient,'mt_client_review_public',{p_provider:id});
export const publishedReviewsWithText=id=>reviewRpc(catalogClient,'mt_client_review_public_v2',{p_provider:id});
export const interactionLabels={consultation:'Initial consultation',representation:'Legal representation'};
export const methods={consented_provider_confirmation:'Provider confirmed interaction with client consent',redacted_evidence_seen:'Moderator inspected redacted evidence (not retained)'};
