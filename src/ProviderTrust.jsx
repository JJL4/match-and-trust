import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {Star,MessageCircle} from 'lucide-react';
import {publishedReviews} from './clientReviews.js';
import {OFFERS,recordEvent} from './experiments.js';
import {summarizePublishedReviews,reviewSummaryText} from './reviewSummary.mjs';

export function ReviewSummary({provider,link=false}) {
  const [state,setState]=useState({id:null,summary:null,error:false});
  useEffect(()=>{
    let active=true;
    if(provider.kind==='Private practice') {
      publishedReviews(provider.id).then(rows=>{
        const summary=summarizePublishedReviews(rows);
        if(active)setState({id:provider.id,summary,error:false});
      }).catch(()=>{if(active)setState({id:provider.id,summary:null,error:true});});
    }
    return()=>{active=false;};
  },[provider.id,provider.kind]);
  if(provider.kind!=='Private practice')return <span className="note">Client ratings not offered for this provider type</span>;
  const current=state.id===provider.id?state:{summary:null,error:false};
  const content=<><Star size={16} aria-hidden="true" className={current.summary?.count?'review-star-rated':''}/><span>{current.error?'Reviews temporarily unavailable':current.summary?reviewSummaryText(current.summary):'Loading reviews…'}</span></>;
  return link?<Link className="review-summary review-summary-link" to={`/lawyer/${provider.id}#client-reviews`}>{content}</Link>:<span className="review-summary">{content}</span>;
}

export function FormerClientOffer({provider}) {
  const [open,setOpen]=useState(false);
  const offer=OFFERS.find(o=>o.id==='client');
  if(provider.kind!=='Private practice')return null;
  return <div className="former-client-offer">
    <div><strong>Hear from a former client</strong><p className="note">Proposed feature · contact not yet available</p></div>
    <button type="button" className="btn secondary small" aria-expanded={open} onClick={()=>{if(!open)recordEvent('offer','client');setOpen(v=>!v);}}><MessageCircle size={17} aria-hidden="true"/> Contact a former client (${offer.price})</button>
    {open&&<div className="former-client-message" role="status"><strong>Thanks for exploring this feature.</strong><p>This is a concept test for {provider.name}. A future service would connect you with a former client who has explicitly agreed to participate. No client contact is currently available, no contact details are shared, and no payment is collected.</p></div>}
  </div>;
}
