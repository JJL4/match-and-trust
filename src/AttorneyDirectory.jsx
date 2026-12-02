import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, ExternalLink, ShieldCheck } from 'lucide-react';
import { directory, filterDirectory, checkedOn, registrationUrl } from './attorneyDirectory.js';
import { issues, boroughs, budgets } from './lawyers.js';

const storageKey='match-trust-real-directory-v1';
function readShortlist(){
  try {const v=JSON.parse(localStorage.getItem(storageKey)||'[]');return Array.isArray(v)?[...new Set(v.filter(id=>directory.some(d=>d.id===id)))].slice(0,3):[];} catch{return [];}
}
function SourceLink({href,children}){return <a href={href} target="_blank" rel="noopener noreferrer">{children} <ExternalLink size={14}/></a>;}
export default function AttorneyDirectory({answers={}}){
  const [filters,setFilters]=useState(()=>({issue:issues.includes(answers.issue)?answers.issue:'All',borough:boroughs.includes(answers.borough)?answers.borough:'Any borough',budget:budgets.map(String).includes(answers.budget)?answers.budget:'Any',kind:'All',query:'',includeUnknown:false}));
  const [saved,setSaved]=useState(readShortlist);
  const [onlySaved,setOnlySaved]=useState(false);
  const [showCompare,setShowCompare]=useState(false);
  const [storageError,setStorageError]=useState(false);
  useEffect(()=>{try{localStorage.setItem(storageKey,JSON.stringify(saved));}catch{setStorageError(true);}},[saved]);
  const change=(key,value)=>setFilters(prev=>({...prev,[key]:value}));
  const clear=()=>{setOnlySaved(false);setFilters({issue:'All',borough:'Any borough',budget:'Any',kind:'All',query:'',includeUnknown:false});};
  const selected=saved.map(id=>directory.find(d=>d.id===id)).filter(Boolean);
  const shown=onlySaved?selected:filterDirectory(filters);
  const fields=[['Service type',d=>d.kind],['Documented area',d=>d.area],['Published initial cost',d=>d.feeText],['Documented issues',d=>d.issues.join(', ')],['Language support',()=> 'Not confirmed — ask provider'],['Important notes',d=>d.note]];
  return <main className="container flow-page attorney-directory">
    <p className="eyebrow">PUBLIC DIRECTORY · REAL-WORLD OPTIONS</p>
    <h1>Find real housing legal help</h1>
    <p className="lead">Browse published NYC tenant-side legal options, compare initial costs, and contact providers directly.</p>
    <div className="notice"><ShieldCheck size={18}/> These listings are not vetted or endorsed by Match &amp; Trust. Individual bar status, availability, languages and final fees have not been independently verified. If you are participating in the study, use fictional profiles for study tasks; do not contact real providers on behalf of the study.</div>
    <div className="directory-toolbar panel">
      <h2>Find options that fit your needs</h2>
      {answers.issue && <p className="note">Filters initially use your demo intake preferences where applicable. Change them at any time. Language and meeting preferences are not assumed.</p>}
      <div className="directory-filters">
        <label>Housing issue<select value={filters.issue} onChange={e=>change('issue',e.target.value)}>{['All',...issues].map(x=><option key={x} value={x}>{x==='All'?'All housing issues':x}</option>)}</select></label>
        <label>Service area<select value={filters.borough} onChange={e=>change('borough',e.target.value)}>{boroughs.map(x=><option key={x}>{x}</option>)}</select></label>
        <label>Initial cost limit<select value={filters.budget} onChange={e=>change('budget',e.target.value)}>{budgets.map(String).map(x=><option key={x} value={x}>{x==='Any'?'Any / unknown':x==='0'?'Published free option':`Up to $${x}`}</option>)}</select></label>
        <label>Provider type<select value={filters.kind} onChange={e=>change('kind',e.target.value)}>{['All','Private practice','Legal aid','Referral service'].map(x=><option key={x}>{x}</option>)}</select></label>
        <label className="directory-search">Search listings<input type="search" value={filters.query} placeholder="Provider name or issue" onChange={e=>change('query',e.target.value)}/></label>
      </div>
      {filters.budget!=='Any'&&<label className="directory-checkbox"><input type="checkbox" checked={filters.includeUnknown} onChange={e=>change('includeUnknown',e.target.checked)}/> Also show providers with unconfirmed fees (not confirmed within budget)</label>}
      <p className="note">A free consultation or eligibility-dependent service is not a promise of free representation. The area filter uses documented coverage, not all areas a provider might serve. The list is small and not exhaustive.</p>
      <div className="action-bar"><button className="btn secondary small" type="button" onClick={clear}>Reset filters</button><button className="btn secondary small" type="button" aria-pressed={onlySaved} onClick={()=>setOnlySaved(v=>!v)}><Bookmark size={16}/>{onlySaved?'Show filtered listings':`My shortlist (${saved.length}/3)`}</button><button className="btn small" type="button" disabled={saved.length<2} aria-expanded={showCompare&&saved.length>=2} onClick={()=>setShowCompare(v=>!v)}>{showCompare&&saved.length>=2?'Hide comparison':'Compare shortlist'}</button></div>
      {storageError&&<p role="alert" className="note">Browser storage is unavailable. Your shortlist may reset on refresh.</p>}
    </div>
    {showCompare&&selected.length>=2&&<section className="directory-compare"><h2>Compare your real options</h2><div className="table-scroll" tabIndex={0} aria-label="Real provider comparison"><table className="comparison-table"><thead><tr><th scope="col">Details</th>{selected.map(d=><th scope="col" key={d.id}>{d.name}</th>)}</tr></thead><tbody>{fields.map(([label,get])=><tr key={label}><th scope="row">{label}</th>{selected.map(d=><td key={d.id}>{get(d)}</td>)}</tr>)}<tr><th scope="row">Provider website</th>{selected.map(d=><td key={d.id}><SourceLink href={d.contact}>Visit provider</SourceLink></td>)}</tr></tbody></table></div></section>}
    <div className="results-top"><strong>{shown.length} {onlySaved?'saved':'listed'} option{shown.length===1?'':'s'}</strong><span className="note">Alphabetical · no paid ranking</span></div>
    {shown.length===0&&<div className="panel"><h2>No listed options meet these filters.</h2><p>Try widening the filters or use our public legal resources. No results does not mean that no legal assistance is available.</p><div className="action-bar"><button className="btn secondary small" onClick={clear}>Reset filters</button><Link className="btn small" to="/resources">Legal resources</Link></div></div>}
    <div className="directory-grid">{shown.map(d=>{const isSaved=saved.includes(d.id);return <article className="panel directory-card" key={d.id}>
      <p className="eyebrow">{d.kind}</p><h2>{d.name}</h2><p className="directory-area">{d.area} · {d.feeText}</p><p>{d.scope}</p><p><strong>Documented issues:</strong> {d.issues.join(', ')}</p><p><strong>Language availability:</strong> Not confirmed — ask provider.</p><p className="note">{d.note}</p><div className="directory-sources"><SourceLink href={d.source}>Published information</SourceLink>{d.extraSource&&<SourceLink href={d.extraSource}>Consultation information</SourceLink>}{d.kind==='Private practice'&&<SourceLink href={registrationUrl}>Check attorney registration</SourceLink>}</div>
      <div className="action-bar"><a className="btn small" href={d.contact} target="_blank" rel="noopener noreferrer">{d.contactText} <ArrowRight size={16}/></a><button className="btn secondary small" type="button" aria-pressed={isSaved} disabled={!isSaved&&saved.length>=3} onClick={()=>setSaved(prev=>prev.includes(d.id)?prev.filter(id=>id!==d.id):prev.length<3?[...prev,d.id]:prev)}><Bookmark size={16}/>{isSaved?'Remove':'Shortlist'}</button></div>
    </article>;})}</div>
    <p className="note">Public source information checked {checkedOn}. Confirm the current details directly before relying on them. No ratings, fictional reviews, booking, or case details are attached to these listings. Your real shortlist stays in this browser and is not counted in study metrics.</p>
    <div className="action-bar"><Link className="btn secondary" to="/resources">Public legal resources</Link><Link className="btn secondary" to="/intake">Return to sample matching demo</Link></div>
  </main>;
}
