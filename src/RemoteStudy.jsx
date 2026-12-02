import { useState, useSyncExternalStore, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { readLog } from './experiments.js';
import { remoteConfigured, subscribeRemote, getRemoteSnapshot, beginRemote, syncRemote, finishRemote } from './remoteStudy.js';
const useRemote = () => useSyncExternalStore(subscribeRemote,getRemoteSnapshot);
export function RemoteStudy({resetJourney}){
  const {hash}=useLocation(); const navigate=useNavigate();
  const [consent,setConsent]=useState(false); const [eligible,setEligible]=useState(false); const [localError,setLocalError]=useState('');
  const {state,error,busy}=useRemote();
  const token=hash.slice(1);
  async function start(){
    try {if(readLog().activeId){setLocalError('End the local facilitator session before opening a remote study.');return;}}
    catch {setLocalError('Local study storage is unavailable.');return;}
    if(await beginRemote(token)){resetJourney();navigate('/',{replace:true});}
  }
  return <main className="container flow-page results"><div className="panel experiment-controls"><p className="eyebrow">VOLUNTARY REMOTE STUDY</p><h1>Help us test Match & Trust</h1><p>Use a fictional housing scenario. Complete the questionnaire and save any sample lawyers you would consider contacting. All lawyer profiles are fictional. When you finish exploring, select Finish study in the study banner.</p><p>We record a random study ID, timestamps, intake progress, counts of matched and saved profiles, concept-offer clicks and sample review submission. We do not send your answers, lawyer IDs, review text, name or documents to the experiment database. The hosting/database providers may maintain technical access logs. If you separately choose to submit a shared fictional sample review, its rating, selected sample feedback and profile ID are stored in a separate table linked to your random study ID and shown publicly only after approval under a generated pseudonym. Participation is voluntary; contact the team using the channel where you received this link if you wish to withdraw or have your record deleted.</p>
  {!remoteConfigured ? <p className="notice">Remote tracking has not been configured. The ordinary website remains available.</p> : state && (!state.finished || state.synced<state.revision) ? <><p className="notice">This tab already has a study session. Finish or retry it before starting another.</p><Link className="btn" to="/intake">Resume study</Link></> : <><label className="option"><input type="checkbox" checked={eligible} onChange={e=>setEligible(e.target.checked)}/> I am an eligible adult international student renter in NYC.</label><label className="option"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/> I consent to the study logging described above.</label><button className="btn" disabled={!token||!consent||!eligible||busy} onClick={start}>{busy?'Connecting…':'Start study'}</button>{!token&&<p className="note">Open the individual study link provided by the team.</p>}</>}
  {(error||localError)&&<p role="alert" className="review-error">{localError||error}</p>}<p><Link to="/">Use the ordinary demo without joining</Link></p></div></main>;
}
export function StudyBanner(){
  const {state,error,busy}=useRemote();
  useEffect(()=>{void syncRemote();const retry=()=>{void syncRemote();};window.addEventListener('online',retry);return()=>window.removeEventListener('online',retry);},[]);
  if(!state)return null;
  const synced=state.synced>=state.revision;
  return <aside className="container notice study-banner" role="status"><div><strong>{state.finished&&synced?'Study completed — results saved':state.finished?'Study ended — upload pending':'Remote study active'}</strong><p className="note">{error?`Sync problem: ${error}`:synced?'Cloud results are up to date.':'Uploading results…'}</p></div><div className="action-bar">{!synced&&!busy&&<button className="btn secondary small" onClick={()=>void syncRemote()}>Retry upload</button>}{!state.finished&&<button className="btn secondary small" onClick={()=>void finishRemote()}>Finish study</button>}</div></aside>;
}
