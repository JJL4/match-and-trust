import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate, useLocation, useParams } from 'react-router-dom';
import { Scale, ArrowRight, ArrowLeft, ShieldCheck, Wallet, Languages, ClipboardList, Users, Bookmark, CheckCircle, MapPin, Columns3 } from 'lucide-react';
import { issues, boroughs, languages, budgets, formats, lawyers } from './lawyers';
import { findMatches } from './matching';
import './App.css';
import { useReviews, ReviewSection, ReviewForm, Moderation } from './ReviewWorkflow.jsx';
import { cloudReviewsEnabled } from './cloudReviews.js';
import { useCloudReviews, CloudReviewForm, CloudModeration } from './CloudReviewWorkflow.jsx';
import { publishedReviews } from './reviews.js';
import { ExperimentDashboard, PremiumOffers } from './ExperimentWorkflow.jsx';
import { recordEvent } from './experiments.js';
import LegalResources, { ResourceSuggestions } from './LegalResources.jsx';
import { RemoteStudy, StudyBanner } from './RemoteStudy.jsx';

const questions = [
  { key: 'issue', label: 'What housing issue do you need help with?', options: issues },
  { key: 'borough', label: 'Where would you prefer your lawyer to be based?', options: boroughs },
  { key: 'language', label: 'What language would you prefer to communicate in?', options: languages },
  { key: 'budget', label: 'What is your maximum initial consultation budget?', options: budgets.map(String), display: x => x === 'Any' ? 'No maximum' : x === '0' ? 'Free consultation only' : `Up to $${x}` },
  { key: 'format', label: 'How would you prefer to meet your lawyer?', options: formats },
];

function Navbar({ saved }) {
  return <header className="navbar"><div className="container nav-inner">
    <Link className="logo" to="/"><Scale size={28}/><span>Match & Trust</span></Link>
    <nav><a href="/#how-it-works">How it works</a><Link to="/resources">Legal resources</Link><Link className="saved-nav" to="/saved"><Bookmark size={17}/> Saved ({saved.length})</Link><Link className="btn small" to="/intake">Find a lawyer</Link></nav>
  </div></header>;
}

function Home() {
  const features = [
    [Scale, 'Housing-specific expertise', 'Find options for your particular housing dispute.'],
    [Wallet, 'Transparent consultation fees', 'Explore options within your budget.'],
    [Languages, 'Language preferences', 'Communicate in a language you are comfortable with.'],
    [ShieldCheck, 'Compare with confidence', 'See relevant information before deciding whom to contact.'],
  ];
  const steps = [
    [ClipboardList, 'Tell us your needs', 'Answer five simple questions. No confidential case details needed.'],
    [Users, 'Get matched', 'Receive up to three free, personalized lawyer matches.'],
    [Bookmark, 'Save your options', 'Keep track of lawyers you would consider contacting.'],
  ];
  return <main>
    <section className="hero"><div className="container hero-grid">
      <div><p className="eyebrow">NYC HOUSING LAW · MADE ACCESSIBLE</p><h1>Find a housing lawyer you can <span>trust.</span></h1>
        <p className="lead">Personalized lawyer matches for international student renters navigating housing disputes in New York City.</p>
        <Link className="btn" to="/intake">Get my 3 free matches <ArrowRight size={20}/></Link>
        <p className="note">Matching is free. Consultation fees may vary. Prototype using sample profiles.</p><Link className="resource-home-link" to="/resources">Looking for real legal help? Explore public resources <ArrowRight size={16}/></Link>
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

function Intake({ answers, setAnswers }) {
  const [step, setStep] = useState(0);
  const navigate = useNavigate();
  const q = questions[step];
  useEffect(() => { recordEvent('intake_start'); }, []);
  function next(e) {
    e.preventDefault();
    if (!answers[q.key]) return;
    if (step === questions.length - 1) { recordEvent('intake_complete', findMatches(lawyers, answers).slice(0,3).map(l => l.id)); navigate('/results'); }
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

function Results({ answers, saved, setSaved }) {
  if (!questions.every(q => answers[q.key])) return <main className="container flow-page"><h1>Start with your preferences.</h1><Link className="btn" to="/intake">Start questionnaire</Link></main>;
  const matches = findMatches(lawyers, answers).slice(0,3);
  function toggle(id) { recordEvent(saved.includes(id) ? 'unsave' : 'save', id); setSaved(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev,id]); }
  return <main className="container flow-page results"><p className="eyebrow">YOUR PERSONALIZED RESULTS</p><h1>Your lawyer matches</h1><p className="lead">{answers.issue} · {answers.borough} · {answers.language}</p>
    <div className="notice">Educational demo: all profiles and fees are fictional. No lawyer is contacted. These results reflect preferences, not lawyer quality or legal outcomes.</div>
    <div className="results-top"><strong>{matches.length} eligible matches shown · {saved.length} saved</strong><Link to="/intake">Edit preferences</Link></div>
    <div className="action-bar"><Link className="btn secondary small" to="/saved"><Bookmark size={17}/> View saved ({saved.length})</Link><Link className="btn secondary small" to="/compare"><Columns3 size={17}/> Compare lawyers</Link></div>
    {matches.length === 0 && <div className="panel"><h2>No matches within your constraints.</h2><p>Try adjusting your budget or issue selection.</p></div>}
    {matches.map(l => <article className="panel result-card" key={l.id}><div className="result-header"><div><p className="eyebrow">SAMPLE PROFILE</p><h2>{l.name}</h2><p className="note">{l.experience} years of illustrative experience</p></div><strong className="fee">{l.fee === 0 ? 'Free consultation' : `$${l.fee} consultation`}</strong></div>
      <div className="profile-info"><span><MapPin size={18}/>{l.borough}</span><span><Languages size={18}/>{l.languages.join(', ')}</span><span>{l.formats.join(' / ')}</span></div>
      <p><strong>Practice areas:</strong> {l.issues.join(', ')}</p><div className="reasons"><p><CheckCircle size={17}/> Matches your housing issue and budget</p><p>{l.sameLanguage ? 'Meets language preference' : 'Preferred language unavailable'}</p><p>{l.sameBorough ? 'Meets location preference' : 'Outside preferred borough'}</p><p>{l.sameFormat ? 'Meets meeting preference' : 'Preferred meeting format unavailable'}</p></div>
      <div className="action-bar"><Link className="btn secondary" to={`/lawyer/${l.id}`}>View profile <ArrowRight size={18}/></Link><button className={`btn ${saved.includes(l.id) ? 'secondary' : ''}`} onClick={() => toggle(l.id)} aria-pressed={saved.includes(l.id)}><Bookmark size={18}/>{saved.includes(l.id) ? 'Saved — remove' : 'Save lawyer'}</button></div>
    </article>)}
    <ResourceSuggestions answers={answers}/>
    <PremiumOffers/>
    {matches.length > 0 && matches.length < 3 && <p className="note">Fewer than three profiles meet your issue and budget. We do not add unsuitable matches just to fill the list.</p>}
  </main>;
}

function Footer() { return <footer className="footer"><div className="container"><div className="logo"><Scale size={24}/> Match & Trust</div><p>Cornell Tech · Product Studio · Group 515</p><p>Educational prototype. Not legal advice. Profiles and prices are illustrative.</p><p><Link className="footer-link" to="/resources">Real legal resources</Link> · <Link className="footer-link" to="/moderation">{cloudReviewsEnabled ? "Moderator sign-in" : "Demo moderation workspace"}</Link> · <Link className="footer-link" to="/experiments">Experiment dashboard</Link></p></div></footer>; }

function useStoredState(key, fallback) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      if (Array.isArray(fallback)) return Array.isArray(parsed) ? parsed.filter(id => lawyers.some(l => l.id === id)) : fallback;
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : fallback;
    } catch { return fallback; }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Storage may be unavailable. */ }
  }, [key, value]);
  return [value, setValue];
}

function ScrollOnNavigation() {
  const { pathname, hash } = useLocation();
  useEffect(() => { if (!hash) window.scrollTo(0, 0); }, [pathname, hash]);
  return null;
}

function feeText(lawyer) {
  return lawyer.fee === 0 ? 'Free consultation' : `$${lawyer.fee} consultation`;
}

function SaveButton({ lawyer, saved, setSaved }) {
  const isSaved = saved.includes(lawyer.id);
  return <button className={`btn ${isSaved ? 'secondary' : ''}`} aria-pressed={isSaved} onClick={() => { recordEvent(isSaved ? 'unsave' : 'save', lawyer.id); setSaved(prev => prev.includes(lawyer.id) ? prev.filter(id => id !== lawyer.id) : [...prev, lawyer.id]); }}><Bookmark size={18}/>{isSaved ? 'Saved — remove' : 'Save lawyer'}</button>;
}

function LawyerProfile({ saved, setSaved, reviews, refresh }) {
  useEffect(() => { if (refresh) void refresh(); }, [refresh]);
  const { id } = useParams();
  const lawyer = lawyers.find(l => l.id === id);
  if (!lawyer) return <main className="container flow-page"><h1>Profile not found</h1><Link className="btn" to="/results">Back to matches</Link></main>;
  return <main className="container flow-page results">
    <Link className="back-link" to="/results"><ArrowLeft size={17}/> Back to matches</Link>
    <div className="notice">Sample attorney profile. All details are fictional. No lawyer is contacted or endorsed by this prototype.</div>
    <article className="panel profile-panel">
      <div className="result-header"><div className="identity"><div className="avatar">{lawyer.id}</div><div><p className="eyebrow">SAMPLE HOUSING LAWYER</p><h1>{lawyer.name}</h1><p className="note">{lawyer.experience} years of illustrative experience</p></div></div><strong className="fee">{feeText(lawyer)}</strong></div>
      <div className="profile-details">
        <div><h3>Practice areas</h3><div className="tags">{lawyer.issues.map(issue => <span key={issue}>{issue}</span>)}</div></div>
        <div><h3>Location</h3><p>{lawyer.borough}, New York City</p></div>
        <div><h3>Languages spoken</h3><p>{lawyer.languages.join(', ')}</p></div>
        <div><h3>Consultation format</h3><p>{lawyer.formats.join(' / ')}</p></div>
        <div><h3>Initial consultation fee</h3><p>{feeText(lawyer)}</p><p className="note">Further legal fees are not available in this demo.</p></div>
        <div><h3>Credentials</h3><p>Not verified — fictional profile.</p></div>
      </div>
      <div className="action-bar"><SaveButton lawyer={lawyer} saved={saved} setSaved={setSaved}/><Link className="btn secondary" to="/compare"><Columns3 size={18}/> Compare lawyers</Link></div>
    </article>
    <ReviewSection lawyer={lawyer} reviews={reviews}/>
  </main>;
}

function SavedLawyers({ saved, setSaved }) {
  const list = saved.map(id => lawyers.find(l => l.id === id)).filter(Boolean);
  return <main className="container flow-page results">
    <p className="eyebrow">YOUR SHORTLIST</p><h1>Saved lawyers</h1><p className="lead">Keep track of options you would consider contacting.</p>
    <div className="notice">All profiles are fictional. Your shortlist is saved only in this browser.</div>
    <div className="action-bar"><Link className="btn secondary" to="/results"><ArrowLeft size={18}/> Back to matches</Link><Link className="btn" to="/compare"><Columns3 size={18}/> Compare lawyers</Link></div>
    {list.length === 0 ? <div className="panel"><h2>No saved lawyers yet.</h2><p>Save a lawyer from your matches or their profile to start a shortlist.</p></div> : list.map(l => <article key={l.id} className="panel result-card"><div className="result-header"><h2>{l.name}</h2><strong className="fee">{feeText(l)}</strong></div><div className="profile-info"><span>{l.borough}</span><span>{l.languages.join(', ')}</span></div><p><strong>Practice areas:</strong> {l.issues.join(', ')}</p><div className="action-bar"><Link className="btn secondary" to={`/lawyer/${l.id}`}>View profile</Link><SaveButton lawyer={l} saved={saved} setSaved={setSaved}/></div></article>)}
  </main>;
}

function Compare({ saved, reviews, refresh }) {
  useEffect(() => { if (refresh) void refresh(); }, [refresh]);
  const candidates = saved.map(id => lawyers.find(l => l.id === id)).filter(Boolean);
  const [selected, setSelected] = useState(() => candidates.slice(0,3).map(l => l.id));
  const list = candidates.filter(l => selected.includes(l.id));
  const activeIds = list.map(l => l.id);
  const fields = [
    ['Initial consultation', feeText], ['Practice areas', l => l.issues.join(', ')], ['Languages', l => l.languages.join(', ')], ['Borough', l => l.borough], ['Meeting format', l => l.formats.join(' / ')], ['Illustrative experience', l => `${l.experience} years`], ['Credentials', () => 'Not verified — demo'], ['Approved sample reviews', l => `${publishedReviews(reviews, l.id).length} (not verified)`]
  ];
  return <main className="container flow-page comparison-page">
    <Link className="back-link" to="/saved"><ArrowLeft size={17}/> Back to saved lawyers</Link>
    <p className="eyebrow">MAKE AN INFORMED CHOICE</p><h1>Compare lawyers</h1><p className="lead">Select two or three saved profiles to compare side by side.</p>
    <div className="notice">All profiles and fees are fictional. This comparison does not assess legal quality or case outcomes.</div>
    {candidates.length < 2 ? <div className="panel"><h2>Save at least two lawyers first.</h2><p>Return to your matches and build your shortlist.</p><div className="action-bar"><Link className="btn" to="/results">View matches</Link></div></div> : <>
      <div className="panel compare-picker"><h2>Choose profiles ({list.length}/3)</h2><div className="options">{candidates.map(l => <label key={l.id} className={`option ${activeIds.includes(l.id) ? 'selected' : ''}`}><input type="checkbox" checked={activeIds.includes(l.id)} disabled={!activeIds.includes(l.id) && list.length >= 3} onChange={() => setSelected(prev => prev.includes(l.id) ? prev.filter(id => id !== l.id) : [...activeIds, l.id])}/>{l.name} · {feeText(l)}</label>)}</div></div>
      {list.length >= 2 ? <div className="table-scroll" tabIndex={0} aria-label="Lawyer comparison table"><table className="comparison-table"><thead><tr><th scope="col">Details</th>{list.map(l => <th scope="col" key={l.id}><Link to={`/lawyer/${l.id}`}>{l.name} <ArrowRight size={15}/></Link></th>)}</tr></thead><tbody>{fields.map(([label, get]) => <tr key={label}><th scope="row">{label}</th>{list.map(l => <td key={l.id}>{get(l)}</td>)}</tr>)}</tbody></table></div> : <p className="note">Select at least two profiles to display the comparison.</p>}
    </>}
  </main>;
}

const useActiveReviews = cloudReviewsEnabled ? useCloudReviews : useReviews;
function App() {
  const [answers,setAnswers] = useStoredState('match-trust-answers-v1', {});
  const [saved,setSaved] = useStoredState('match-trust-saved-v1', []);
  const { reviews, setReviews, storageError, refresh, cloudError } = useActiveReviews();
  return <BrowserRouter><ScrollOnNavigation/><Navbar saved={saved}/><StudyBanner/>{cloudError && <div className="container notice" role="alert">Shared reviews unavailable. Refresh after checking the database setup.</div>}{storageError && <div className="notice" role="alert">Browser storage is unavailable. Reviews will not persist after refresh.</div>}<Routes>
    <Route path="/" element={<Home/>}/>
    <Route path="/study" element={<RemoteStudy resetJourney={() => {setAnswers({});setSaved([]);}}/>}/>
    <Route path="/resources" element={<LegalResources answers={answers}/>}/>
    <Route path="/intake" element={<Intake answers={answers} setAnswers={setAnswers}/>}/>
    <Route path="/results" element={<Results answers={answers} saved={saved} setSaved={setSaved}/>}/>
    <Route path="/lawyer/:id" element={<LawyerProfile saved={saved} setSaved={setSaved} reviews={reviews} refresh={refresh}/>}/>
    <Route path="/saved" element={<SavedLawyers saved={saved} setSaved={setSaved}/>}/>
    <Route path="/compare" element={<Compare saved={saved} reviews={reviews} refresh={refresh}/>}/>
    <Route path="/lawyer/:id/review" element={cloudReviewsEnabled ? <CloudReviewForm/> : <ReviewForm setReviews={setReviews}/>}/>
    <Route path="/experiments" element={<ExperimentDashboard resetJourney={() => {setAnswers({});setSaved([]);}}/>}/>
    <Route path="/moderation" element={cloudReviewsEnabled ? <CloudModeration refresh={refresh}/> : <Moderation reviews={reviews} setReviews={setReviews}/>}/>
    <Route path="*" element={<main className="container flow-page"><h1>Page not found</h1><Link className="btn" to="/">Return home</Link></main>}/>
  </Routes><Footer/></BrowserRouter>;
}
export default App;
