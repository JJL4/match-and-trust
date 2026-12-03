import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate, useNavigate, useLocation, useParams } from 'react-router-dom';
import { Scale, ArrowRight, ArrowLeft, ShieldCheck, Wallet, Languages, ClipboardList, Users, Bookmark, ExternalLink } from 'lucide-react';
import { issues, boroughs, languages, budgets, formats } from './lawyers.js';
import { rankProviders, evaluate, registrationUrl, checkedOn } from './attorneyDirectory.js';
import './App.css';
import ProviderAdmin from './ProviderAdmin.jsx';
import {PublicClientReviews,ClientReviewForm,ClientReviewAdmin} from './ClientReviewWorkflow.jsx';
import {getCatalog} from './providerCatalog.js';
import { ExperimentDashboard, PremiumOffers } from './ExperimentWorkflow.jsx';
import { recordEvent } from './experiments.js';
import LegalResources, { ResourceSuggestions } from './LegalResources.jsx';
import { RemoteStudy, StudyBanner } from './RemoteStudy.jsx';
const questions = [
  { key: 'issue', label: 'What housing issue do you need help with?', options: issues },
  { key: 'borough', label: 'Which borough should the provider serve?', options: boroughs },
  { key: 'language', label: 'What language would you prefer to communicate in?', options: languages },
  { key: 'budget', label: 'What is your maximum initial consultation budget?', options: budgets.map(String), display: x => x === 'Any' ? 'No maximum' : x === '0' ? 'Free consultation only' : `Up to $${x}` },
  { key: 'format', label: 'How would you prefer to meet your lawyer?', options: formats },
];

function Navbar({ saved }) {
  return <header className="navbar"><div className="container nav-inner">
    <Link className="logo" to="/"><Scale size={28}/><span>Match & Trust</span></Link>
    <nav><a href="/#how-it-works">How it works</a><Link to="/resources">Legal resources</Link><Link className="directory-nav" to="/directory">Provider directory</Link><Link className="saved-nav" to="/saved"><Bookmark size={17}/> Saved ({saved.length})</Link><Link className="btn small" to="/intake">Find a lawyer</Link></nav>
  </div></header>;
}

function Home() {
  const features = [
    [Scale, 'Housing-specific expertise', 'Find options for your particular housing dispute.'],
    [Wallet, 'Published consultation fees', 'See published costs and identify unconfirmed fees.'],
    [Languages, 'Language preferences', 'See published language support and interpretation options.'],
    [ShieldCheck, 'Compare with confidence', 'See relevant information before deciding whom to contact.'],
  ];
  const steps = [
    [ClipboardList, 'Tell us your needs', 'Answer five simple questions. No confidential case details needed.'],
    [Users, 'Get matched', 'Receive up to three real legal-provider suggestions, with preference gaps shown.'],
    [Bookmark, 'Save your options', 'Keep track of lawyers you would consider contacting.'],
  ];
  return <main>
    <section className="hero"><div className="container hero-grid">
      <div><p className="eyebrow">NYC HOUSING LAW · MADE ACCESSIBLE</p><h1>Find a housing lawyer you can <span>trust.</span></h1>
        <p className="lead">Personalized lawyer matches for international student renters navigating housing disputes in New York City.</p>
        <Link className="btn" to="/intake">Find my free matches <ArrowRight size={20}/></Link>
        <p className="note">Matching is free. Consultation fees may vary. Publicly sourced listings; confirm fees, credentials and availability directly.</p><Link className="resource-home-link" to="/resources">Explore public legal resources <ArrowRight size={16}/></Link><div><Link className="resource-home-link" to="/directory">Browse real attorneys and legal aid <ArrowRight size={16}/></Link></div>
      </div>
      <div className="panel"><h2>Your legal needs come first.</h2>
        {features.map(([Icon, title, text]) => <div className="feature" key={title}><div className="feature-icon"><Icon size={24}/></div><div><h3>{title}</h3><p>{text}</p></div></div>)}
      </div>
    </div></section>
    <section id="how-it-works" className="container section"><div className="section-title"><p className="eyebrow">THREE SIMPLE STEPS</p><h2>How it works</h2></div><div className="steps">
      {steps.map(([Icon,title,text],i) => <article className="panel step" key={title}><div className="feature-icon"><Icon size={26}/></div><h3>{i+1}. {title}</h3><p>{text}</p></article>)}
    </div></section>
    <section className="cta"><div className="container"><h2>Take the first step.</h2><p>Find options that fit your circumstances.</p><Link className="btn" to="/intake">Find my matches <ArrowRight size={18}/></Link></div></section>
  </main>;
}

function Intake({ answers, setAnswers, providers }) {
  const [step, setStep] = useState(0);
  const navigate = useNavigate();
  const q = questions[step];
  useEffect(() => { recordEvent('intake_start'); }, []);
  function next(e) {
    e.preventDefault();
    if (!answers[q.key]) return;
    if (step === questions.length - 1) { recordEvent('intake_complete', rankProviders(answers,providers).slice(0,3).map(l => l.id)); navigate('/results'); }
    else setStep(s => s + 1);
  }
  return <main className="container flow-page"><div className="flow-card panel">
    <p className="eyebrow">YOUR FREE LAWYER MATCHES</p><p className="note">Question {step+1} of {questions.length}</p>
    <progress value={step+1} max={questions.length} aria-label="Questionnaire progress"/>
    <form onSubmit={next}><fieldset><legend>{q.label}</legend>
      <div className="options">{q.options.map(option => <label className={`option ${answers[q.key] === option ? 'selected' : ''}`} key={option}>
        <input type="radio" name={q.key} value={option} checked={answers[q.key] === option} onChange={() => setAnswers(prev => ({...prev, [q.key]: option}))}/><span>{q.display ? q.display(option) : option}</span>
      </label>)}</div>
    </fieldset><div className="form-actions"><button className="btn secondary" type="button" onClick={() => step === 0 ? navigate('/') : setStep(s => s - 1)}><ArrowLeft size={18}/> Back</button><button className="btn" disabled={!answers[q.key]} type="submit">{step===questions.length-1 ? 'See my matches' : 'Continue'} <ArrowRight size={18}/></button></div></form>
    <p className="note">No names, addresses, or private case documents are needed.</p>
  </div></main>;
}

function Source({href,children}){return <a href={href} target="_blank" rel="noopener noreferrer">{children} <ExternalLink size={14}/></a>}
function Disclosure(){return <div className="notice"><ShieldCheck size={18}/> Publicly documented providers, not independently vetted. Confirm attorney registration, availability, language, costs and conflicts directly. Legal aid and referral services are not individual lawyers. No legal advice or guarantee of representation.</div>}
function SaveButton({d,saved,toggle}){const on=saved.includes(d.id);return <button className={`btn ${on?'secondary':''}`} aria-pressed={on} onClick={()=>toggle(d.id)}><Bookmark size={17}/>{on?'Saved — remove':'Save option'}</button>}
function Status({d}){return <div className="match-status"><p><strong>Issue:</strong> {d.issueStatus}</p><p><strong>Location:</strong> {d.areaOK?'Documented service area fits':'Outside documented preferred area'}</p><p><strong>Language:</strong> {d.langStatus}</p><p><strong>Budget:</strong> {d.feeStatus}</p><p><strong>Meeting:</strong> {d.formatStatus}</p></div>}
function ProviderCard({d,saved,toggle,showStatus=true}){return <article className="panel result-card"><div className="result-header"><div><p className="eyebrow">{d.kind} · {showStatus?(d.exact?'PUBLISHED PREFERENCES FIT':'OPTION — CHECK DETAILS'):'PUBLIC LISTING'}</p><h2>{d.name}</h2><p className="note">{d.area}</p></div><strong className="fee">{d.feeText}</strong></div><p>{d.scope}</p>{showStatus&&<Status d={d}/>}<p className="note">{d.note}</p><p className="source-line"><Source href={d.source}>Practice source</Source>{d.extraSource&&<> · <Source href={d.extraSource}>Additional source</Source></>}</p><div className="action-bar"><Link className="btn secondary" to={`/lawyer/${d.id}`}>View details <ArrowRight size={17}/></Link><SaveButton d={d} saved={saved} toggle={toggle}/></div></article>}
function Results({answers,saved,toggle,providers}){
 if(!questions.every(q=>answers[q.key]))return <main className="container flow-page"><h1>Start with your preferences.</h1><Link className="btn" to="/intake">Start questionnaire</Link></main>;
 const ranked=rankProviders(answers,providers), matches=ranked.slice(0,3), exact=matches.filter(d=>d.exact).length;
 return <main className="container flow-page results"><p className="eyebrow">YOUR PERSONALIZED RESULTS</p><h1>Your legal options</h1><p className="lead">{answers.issue} · {answers.borough} · {answers.language}</p><Disclosure/><div className="results-top"><strong>{matches.length} real options · {exact} published preference fits</strong><Link to="/intake">Edit preferences</Link></div>{exact<3&&<div className="panel"><h2>{exact===0?'No fully documented private-attorney match':'Some preferences need confirmation'}</h2><p>These are real leads, not guaranteed matches. Missing information is marked on each card. We do not invent language support, prices or meeting formats.</p></div>}{matches.map(d=><ProviderCard key={d.id} d={d} saved={saved} toggle={toggle}/>)}<div className="action-bar"><Link className="btn" to="/directory">Browse all relevant providers <ArrowRight size={18}/></Link><Link className="btn secondary" to="/compare">Compare saved options</Link></div><ResourceSuggestions answers={answers}/><PremiumOffers/></main>
}
function Directory({answers,saved,toggle,providers}){
 const [filters,setFilters]=useState(()=>({issue:answers.issue||'All',borough:answers.borough||'Any borough',language:answers.language||'No preference',budget:answers.budget||'Any',format:answers.format||'Either',kind:'All',query:'',strict:false}));
 const change=(k,v)=>setFilters(f=>({...f,[k]:v}));
 const rows=rankProviders(filters,providers).filter(d=>(filters.kind==='All'||d.kind===filters.kind)&&(!filters.strict||d.exact)&&[d.name,d.scope,d.area,...d.languages].join(' ').toLowerCase().includes(filters.query.toLowerCase()));
 const fields=[['issue','Housing issue',['All',...issues]],['borough','Service area',boroughs],['language','Language',languages],['budget','Initial cost limit',budgets.map(String)],['format','Meeting format',formats],['kind','Provider type',['All','Private practice','Legal aid','Referral service','Legal advice hotline']]];
 return <main className="container flow-page results attorney-directory"><p className="eyebrow">PUBLIC DIRECTORY</p><h1>Browse real legal providers</h1><Disclosure/><div className="panel directory-toolbar"><div className="directory-filters">{fields.map(([key,label,options])=><label key={key}>{label}<select value={filters[key]} onChange={e=>change(key,e.target.value)}>{options.map(v=><option key={v} value={v}>{key==='budget'&&v!=='Any'?v==='0'?'Free only':`Up to $${v}`:v}</option>)}</select></label>)}<label>Search<input type="search" value={filters.query} onChange={e=>change('query',e.target.value)}/></label></div><label className="directory-checkbox"><input type="checkbox" checked={filters.strict} onChange={e=>change('strict',e.target.checked)}/> Only show private practices with all selected preferences documented</label><p className="note">By default, we include related leads with missing or different preferences and label those gaps. This is a curated list, not every NYC lawyer.</p><div className="action-bar"><button className="btn secondary" onClick={()=>setFilters({issue:'All',borough:'Any borough',language:'No preference',budget:'Any',format:'Either',kind:'All',query:'',strict:false})}>Reset filters</button><Link className="btn secondary" to="/saved">Saved ({saved.length})</Link></div></div><h2>{rows.length} listed options</h2>{rows.length===0&&<p>No options meet all selected preferences. Turn off the strict filter or explore <Link to="/resources">legal resources</Link>.</p>}{rows.map(d=><ProviderCard key={d.id} d={d} saved={saved} toggle={toggle}/>)}</main>
}
function Profile({answers,saved,toggle,providers}){const {id}=useParams();const raw=providers.find(d=>d.id===id);if(!raw)return <Navigate to="/directory" replace/>;const d=evaluate(raw,answers);return <main className="container flow-page results"><Link className="back-link" to="/results"><ArrowLeft size={17}/> Back to matching</Link><Disclosure/><ProviderCard d={d} saved={saved} toggle={toggle}/><div className="panel"><h2>Contact and verify</h2><p>{d.phone?`Published phone: ${d.phone}`:'See provider website for contact details.'}</p><p><strong>Published languages:</strong> {d.languages.join(', ')||'Not confirmed'}{d.interpreter?' · Intake interpretation available':''}</p><p><strong>Published meeting formats:</strong> {d.formats.join(', ')||'Not confirmed'}</p><div className="action-bar"><a className="btn" href={d.contact} target="_blank" rel="noopener noreferrer">Visit provider <ExternalLink size={17}/></a><a className="btn secondary" href={registrationUrl} target="_blank" rel="noopener noreferrer">Check NY attorney registration <ExternalLink size={17}/></a></div><p className="note">Published sources checked: {d.sourceCheckedOn||checkedOn}.</p><p className="note">{d.registrationName?<>Manual registration check: {d.registrationName} — {d.registrationStatus}, {d.registrationCheckedOn}. <Source href={d.registrationSource}>Check source</Source>. Not a firm-wide verification.</>:"Individual registration has not been independently checked for this listing."}</p></div><PublicClientReviews provider={d}/></main>}
function Saved({answers,saved,toggle,providers}){return <main className="container flow-page results"><h1>Saved legal options</h1><p className="lead">Your shortlist is stored in this browser.</p><div className="action-bar"><Link className="btn secondary" to="/directory">Browse options</Link><Link className="btn" to="/compare">Compare options</Link></div>{!saved.length&&<p>No options saved yet.</p>}{saved.map(id=>providers.find(d=>d.id===id)).filter(Boolean).map(d=><ProviderCard key={d.id} d={evaluate(d,answers)} saved={saved} toggle={toggle}/>)}</main>}
function Compare({saved,providers}){const candidates=providers.filter(d=>saved.includes(d.id));const [selected,setSelected]=useState(()=>saved.slice(0,3));const list=candidates.filter(d=>selected.includes(d.id));const fields=[['Type',d=>d.kind],['Published area',d=>d.area],['Initial cost',d=>d.feeText],['Documented issues',d=>d.issues.join(', ')||'General housing — ask'],['Languages',d=>d.languages.join(', ')|| (d.interpreter?'Intake interpreters':'Not confirmed')],['Meeting',d=>d.formats.join(', ')||'Not confirmed'],['Source',d=><Source href={d.source}>Provider website</Source>]];return <main className="container flow-page results"><h1>Compare legal options</h1><Disclosure/><Link to="/saved">Back to saved options</Link><div className="panel"><h2>Choose up to three ({list.length}/3)</h2>{candidates.map(d=><label key={d.id} className="option"><input type="checkbox" checked={selected.includes(d.id)} disabled={!selected.includes(d.id)&&list.length>=3} onChange={()=>setSelected(s=>s.includes(d.id)?s.filter(x=>x!==d.id):[...s,d.id])}/>{d.name}</label>)}{candidates.length<2&&<p>Save at least two options to compare.</p>}</div>{list.length>=2&&<div className="table-scroll"><table className="comparison-table"><thead><tr><th>Details</th>{list.map(d=><th key={d.id}><Link to={`/lawyer/${d.id}`}>{d.name}</Link></th>)}</tr></thead><tbody>{fields.map(([label,get])=><tr key={label}><th>{label}</th>{list.map(d=><td key={d.id}>{get(d)}</td>)}</tr>)}</tbody></table></div>}</main>}
function Footer(){return <footer className="footer"><div className="container"><div className="logo"><Scale size={24}/> Match & Trust</div><p>Cornell Tech · Product Studio · Group 515</p><p>Educational prototype · Source dates shown on provider profiles · Not legal advice.</p><p><Link className="footer-link" to="/resources">Legal resources</Link> · <Source href={registrationUrl}>NY attorney registration</Source> · <Link className="footer-link" to="/experiments">Experiment dashboard</Link> · <Link className="footer-link" to="/admin/providers">Manage providers</Link> · <Link className="footer-link" to="/moderation">Review moderation</Link></p></div></footer>}
function useStoredState(key,fallback){const [value,setValue]=useState(()=>{try{const v=JSON.parse(localStorage.getItem(key));if(Array.isArray(fallback))return Array.isArray(v)?[...new Set(v.filter(id=>typeof id==='string'&&id.startsWith('real-')))]:fallback;return v&&typeof v==='object'&&!Array.isArray(v)?v:fallback;}catch{return fallback;}});useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(value));}catch{/* Storage unavailable */}},[key,value]);return [value,setValue]}
function ScrollOnNavigation(){const {pathname,hash}=useLocation();useEffect(()=>{if(!hash)window.scrollTo(0,0)},[pathname,hash]);return null}
function App(){const [catalog,setCatalog]=useState({providers:[],mode:'loading'});const [catalogError,setCatalogError]=useState('');async function refreshCatalog(){try{const next=await getCatalog();setCatalog(next);setCatalogError('');}catch(e){setCatalogError(e.message);setCatalog({providers:[],mode:'error'});}}useEffect(()=>{void refreshCatalog();},[]);const providers=catalog.providers;const [answers,setAnswers]=useStoredState('match-trust-answers-v1',{});const [allSaved,setSaved]=useStoredState('match-trust-real-directory-v1',[]);const saved=allSaved.filter(id=>providers.some(d=>d.id===id));function toggle(id){if(!providers.some(d=>d.id===id))return;const on=saved.includes(id);recordEvent(on?'unsave':'save',id);setSaved(prev=>on?prev.filter(x=>x!==id):[...prev,id]);}const resetJourney=()=>{setAnswers({});setSaved([]);};const ready=catalog.mode!=='loading'&&catalog.mode!=='error';const gate=element=>ready?element:<main className="container flow-page"><h1>Provider directory unavailable</h1><p>Wait for the directory to load or retry. You can still browse legal resources.</p><Link to="/resources">Legal resources</Link></main>;return <BrowserRouter><ScrollOnNavigation/><Navbar saved={saved}/><StudyBanner/>{catalog.mode!=='cloud'&&<aside className="container notice" role="status">{catalog.mode==='loading'?'Loading provider catalog…':catalog.mode==='error'?<>Provider catalog unavailable. {catalogError} <button className="btn secondary small" onClick={refreshCatalog}>Retry</button></>:catalog.mode==='setup'?'Database migration not installed yet. Using the bundled directory.':'Local bundled directory (Supabase not configured).'}</aside>}<Routes><Route path="/" element={<Home/>}/><Route path="/study" element={<RemoteStudy resetJourney={resetJourney}/>}/><Route path="/resources" element={<LegalResources answers={answers}/>}/><Route path="/directory" element={gate(<Directory answers={answers} saved={saved} toggle={toggle} providers={providers}/>)}/><Route path="/intake" element={gate(<Intake answers={answers} setAnswers={setAnswers} providers={providers}/>)}/><Route path="/results" element={gate(<Results answers={answers} saved={saved} toggle={toggle} providers={providers}/>)}/><Route path="/lawyer/:id" element={gate(<Profile answers={answers} saved={saved} toggle={toggle} providers={providers}/>)}/><Route path="/saved" element={gate(<Saved answers={answers} saved={saved} toggle={toggle} providers={providers}/>)}/><Route path="/compare" element={gate(<Compare saved={saved} providers={providers}/>)}/><Route path="/lawyer/:id/review" element={gate(<ClientReviewForm providers={providers}/>)}/><Route path="/moderation" element={<ClientReviewAdmin/>}/><Route path="/admin/providers" element={<ProviderAdmin onCatalogChange={refreshCatalog}/>}/><Route path="/experiments" element={<ExperimentDashboard resetJourney={resetJourney}/>}/><Route path="*" element={<main className="container flow-page"><h1>Page not found</h1><Link to="/">Return home</Link></main>}/></Routes><Footer/></BrowserRouter>}
export default App;
