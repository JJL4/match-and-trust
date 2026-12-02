import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, Star, CheckCircle, FileCheck } from 'lucide-react';
import { cloudReviewsEnabled } from './cloudReviews.js';
import { lawyers } from './lawyers';
import { recordEvent } from './experiments.js';
import { REVIEW_KEY, loadReviews, createReview, moderateReview, publishedReviews } from './reviews.js';

export function useReviews() {
  const [reviews, setReviews] = useState(() => loadReviews(localStorage));
  const [storageError, setStorageError] = useState(false);
  useEffect(() => {
    try { localStorage.setItem(REVIEW_KEY, JSON.stringify(reviews)); }
    catch { setStorageError(true); }
  }, [reviews]);
  return { reviews, setReviews, storageError };
}

function Stars({ rating }) {
  return <span className="review-stars" aria-label={`${rating} out of 5 stars`}>
    {[1,2,3,4,5].map(n => <Star key={n} size={17} fill={n <= rating ? 'currentColor' : 'none'} aria-hidden="true"/>)}
    <span className="note">{rating}/5</span>
  </span>;
}

export function ReviewSection({ lawyer, reviews }) {
  const list = publishedReviews(reviews, lawyer.id);
  return <section className="panel profile-panel review-section">
    <div className="result-header"><div><p className="eyebrow">CLIENT FEEDBACK · DEMO</p><h2>Client reviews</h2></div><Link className="btn small" to={`/lawyer/${lawyer.id}/review`}>Write a review</Link></div>
    <p className="note">{cloudReviewsEnabled ? "All feedback here is fictional, shared after moderator approval, and not verified. Refresh the page to see new approvals." : "All feedback here is simulated and stored in this browser. Moderation does not verify a lawyer or a client relationship."}</p>
    {list.length === 0 ? <p className="review-empty">No approved sample reviews yet.</p> : list.map(r => <article className="review-item" key={r.id}>
      <div className="result-header"><strong>{r.alias}</strong><Stars rating={r.rating}/></div>
      <p className="review-status approved">Moderated sample · Not verified</p><p className="review-text">{r.text}</p>
    </article>)}
  </section>;
}

export function ReviewForm({ setReviews }) {
  const { id } = useParams();
  const lawyer = lawyers.find(l => l.id === id);
  const [alias,setAlias] = useState('');
  const [rating,setRating] = useState(0);
  const [text,setText] = useState('');
  const [proofSelected,setProofSelected] = useState(false);
  const [consent,setConsent] = useState(false);
  const [submitted,setSubmitted] = useState(false);
  const [error,setError] = useState('');
  if (!lawyer) return <main className="container flow-page"><h1>Profile not found</h1><Link to="/results" className="btn">Back to matches</Link></main>;
  function submit(e) {
    e.preventDefault();
    try {
      const review = createReview({id:crypto.randomUUID(),lawyerId:id,alias,rating,text,proofSelected,consent});
      setReviews(prev => [...prev,review]); recordEvent('review'); setSubmitted(true); setError('');
    } catch (err) { setError(err.message); }
  }
  return <main className="container flow-page results">
    <Link className="back-link" to={`/lawyer/${id}`}><ArrowLeft size={17}/> Back to profile</Link>
    <div className="panel review-form">
      {submitted ? <div className="review-confirm"><CheckCircle size={48}/><h1>Review submitted</h1><p>Your sample review is pending moderation. It will appear on this profile only after approval.</p><div className="action-bar"><Link className="btn" to={`/lawyer/${id}`}>Back to profile</Link><Link className="btn secondary" to="/moderation">Open demo moderation</Link></div></div> : <>
      <p className="eyebrow">SHARE YOUR EXPERIENCE · DEMO</p><h1>Write a review</h1><p className="lead">{lawyer.name}</p>
      <div className="notice"><ShieldCheck size={20}/> Use a made-up display name and fictional feedback only. Do not enter identifying information, case details, or real legal documents. This is a browser-local prototype, not a secure or anonymous production service.</div>
      <form onSubmit={submit}>
        <label className="review-label" htmlFor="alias">Public display name (pseudonym)</label><input id="alias" className="review-input" value={alias} onChange={e=>setAlias(e.target.value)} placeholder="e.g. NYC Renter 01" maxLength={40} required/>
        <fieldset className="review-rating"><legend>Overall experience (required)</legend><div className="rating-buttons">{[1,2,3,4,5].map(n=><button className={`rating-button ${rating===n?'active':''}`} type="button" aria-label={`${n} star${n===1?'':'s'}`} aria-pressed={rating===n} key={n} onClick={()=>setRating(n)}><Star size={25} fill={n<=rating?'currentColor':'none'}/><span>{n}</span></button>)}</div></fieldset>
        <label className="review-label" htmlFor="review-text">Your experience</label><textarea id="review-text" className="review-input" rows={5} value={text} onChange={e=>setText(e.target.value)} placeholder="Describe communication, fee clarity and overall experience using a fictional scenario." minLength={10} maxLength={1000} required/><p className="note count">{text.length}/1000</p>
        <div className="proof-box"><h3><FileCheck size={19}/> Proof of lawyer interaction (optional demo)</h3><p className="note">Only select a dummy test file. No file contents or filename are read, uploaded or stored. This records only whether a sample file was selected; it is not verification.</p><input aria-label="Select a dummy proof file" type="file" accept=".pdf,.png,.jpg,.jpeg,.txt" onChange={e=>setProofSelected(e.target.files.length>0)}/>{proofSelected&&<p className="review-status pending">Sample proof selected — not verified</p>}</div>
        <label className="option review-consent"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} required/> I confirm this is fictional feedback and contains no confidential or identifying information.</label>
        {error&&<p className="review-error" role="alert">{error}</p>}
        <button className="btn" type="submit" disabled={!rating||!consent}>Submit for moderation</button>
      </form></>}
    </div>
  </main>;
}

export function Moderation({ reviews, setReviews }) {
  const pending = reviews.filter(r=>r.status==='pending');
  const processed = reviews.filter(r=>r.status!=='pending');
  function decide(id,status){setReviews(prev=>moderateReview(prev,id,status));}
  return <main className="container flow-page results">
    <p className="eyebrow">TEAM WORKSPACE · DEMO ONLY</p><h1>Review moderation</h1><p className="lead">Check sample feedback before it appears on a profile.</p>
    <div className="notice">This route is public and has no authentication. It is only for demonstrating the moderation workflow with fictional data. Approval is not verification. No documents are available for inspection.</div>
    <h2 className="review-heading">Pending reviews ({pending.length})</h2>
    {pending.length===0&&<div className="panel review-empty">No reviews awaiting moderation.</div>}
    {pending.map(r=><article className="panel result-card" key={r.id}><div className="result-header"><div><h2>{lawyers.find(l=>l.id===r.lawyerId)?.name||'Unknown sample profile'}</h2><p className="note">Public pseudonym: {r.alias}</p></div><Stars rating={r.rating}/></div><p className="review-status pending">{r.proofSelected?'Sample proof selected — not verified':'No sample proof selected'}</p><p className="review-text">{r.text}</p><p className="note">Check for identifying details, confidential case information and inappropriate content before approving.</p><div className="action-bar"><button className="btn" onClick={()=>decide(r.id,'approved')}>Approve sample</button><button className="btn reject-btn" onClick={()=>decide(r.id,'rejected')}>Reject sample</button></div></article>)}
    <h2 className="review-heading">Processed reviews ({processed.length})</h2>
    {processed.length===0&&<p className="note">No processed reviews yet.</p>}
    {processed.map(r=><article className="panel result-card" key={r.id}><div className="result-header"><strong>{r.alias} · {lawyers.find(l=>l.id===r.lawyerId)?.name||'Unknown profile'}</strong><span className={`review-status ${r.status}`}>{r.status==='approved'?'Approved sample':'Rejected sample'}</span></div><p className="review-text">{r.text}</p><div className="action-bar"><Link className="btn secondary small" to={`/lawyer/${r.lawyerId}`}>View profile</Link></div></article>)}
  </main>;
}
