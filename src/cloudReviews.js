import { createClient } from '@supabase/supabase-js';
import { remoteConfigured } from './remoteStudy.js';
export const cloudReviewsEnabled = remoteConfigured;
// Separate auth client: never change the participant study client's authentication.
export const reviewClient = cloudReviewsEnabled ? createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY, {auth:{persistSession:false,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'mt-moderator-v1'}}) : null;
export const feedbackOptions = {
 clear:'In this fictional scenario, the consultation process was explained clearly.',
 cost:'In this fictional scenario, the consultation fee was explained upfront.',
 language:'In this fictional scenario, communication in the preferred language was helpful.',
 unclear:'In this fictional scenario, the next steps and fees could have been clearer.'
};
export function toReview(r) {return {id:r.id,lawyerId:r.lawyer_id,rating:r.rating,status:r.status,alias:`Sample renter ${r.id.slice(0,8)}`,text:feedbackOptions[r.feedback_code] || 'Sample feedback',proofSelected:false};}
export async function rpc(name,args={}) {if(!reviewClient)throw new Error('Cloud reviews are not configured.');const {data,error}=await reviewClient.rpc(name,args);if(error)throw new Error(error.message);return data;}
export const loadPublished = async () => (await rpc('mt_public_sample_reviews')).map(toReview);
export const loadQueue = async () => (await rpc('mt_moderator_reviews')).map(toReview);
