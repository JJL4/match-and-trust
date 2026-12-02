import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { relevantResources, resources } from './legalResources.js';

function ResourceCard({ resource: r }) {
  return <article className="panel resource-card">
    <p className="eyebrow">{r.type}</p><h3>{r.name}</h3>
    <p className="resource-cost">{r.cost}</p><p>{r.description}</p>
    {r.contact && <p className="note">{r.contact}</p>}
    <a className="btn secondary small" href={r.url} target="_blank" rel="noopener noreferrer">{r.action} <ArrowRight size={16}/></a>
  </article>;
}
export function ResourceSuggestions({ answers }) {
  const relevant = relevantResources(answers.issue, answers.budget).slice(0, 3);
  return <section className="resource-section" aria-labelledby="resource-suggestions">
    <p className="eyebrow">REAL-WORLD NEXT STEPS</p><h2 id="resource-suggestions">Explore actual housing assistance</h2>
    <p className="note">Public services selected by your housing issue and budget preference, not verified individual matches. Confirm eligibility, language support, and fees directly.</p>
    <div className="resource-grid">{relevant.map(r => <ResourceCard key={r.id} resource={r}/>)}</div>
    <Link className="btn secondary small" to="/resources">View all legal resources <ArrowRight size={16}/></Link>
  </section>;
}
export default function LegalResources({ answers }) {
  const list = answers?.issue ? [...relevantResources(answers.issue, answers.budget), ...resources.filter(r => !relevantResources(answers.issue, answers.budget).some(x=>x.id===r.id))] : resources;
  return <main className="container flow-page resources-page">
    <p className="eyebrow">PUBLIC LEGAL RESOURCES</p><h1>Real help for NYC renters</h1>
    <p className="lead">Explore official information, legal aid and attorney referral services.</p>
    <div className="notice"><ShieldCheck size={18}/> These are real external resources, separate from our fictional lawyer profiles. We do not endorse individual lawyers or guarantee eligibility, availability, or fees.</div>
    {answers?.issue && <p className="note">Relevant resources for {answers.issue} appear first.</p>}
    <div className="resource-grid">{list.map(r => <ResourceCard key={r.id} resource={r}/>)}</div>
    <p className="note">Links and published information checked December 2, 2026. Confirm current information on the provider’s site. This prototype does not provide legal advice.</p>
    <Link className="btn secondary" to="/intake">Return to matching demo</Link>
  </main>;
}
