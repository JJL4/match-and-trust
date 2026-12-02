import { recordRemote, remoteActive } from './remoteStudy.js';
// Local, facilitator-led experiment log. No names, legal details or review text.
export const EXPERIMENT_KEY = 'match-trust-experiments-real-v09';
export const OFFERS = [
  { id: 'more', title: 'See more matches', price: 5, description: 'Explore additional lawyer options.' },
  { id: 'client', title: 'Contact a former client', price: 5, description: 'Ask a former client about their experience.' },
  { id: 'pack', title: 'Case-prep pack', price: 20, description: 'Prepare for an initial consultation.' }
];
const empty = () => ({ activeId: null, participants: [] });
export function readLog(storage = globalThis.localStorage) {
  const raw = storage.getItem(EXPERIMENT_KEY);
  if (!raw) return empty();
  const log = JSON.parse(raw);
  if (!Array.isArray(log.participants)) throw new Error('Experiment log is invalid.');
  return log;
}
function write(log, storage) { storage.setItem(EXPERIMENT_KEY, JSON.stringify(log)); return log; }
export function startParticipant(storage = globalThis.localStorage) {
  if (remoteActive()) throw new Error('Finish the remote study and sync it before starting a local session.');
  const log = readLog(storage);
  if (log.activeId) throw new Error('End the current participant first.');
  const id = `P${String(log.participants.length + 1).padStart(3, '0')}`;
  const participant = { id, reachedAt: new Date().toISOString(), started: false, completed: false, matchIds: [], savedIds: [], offers: [], reviewSubmitted: false, ended: false };
  return write({ activeId: id, participants: [...log.participants, participant] }, storage);
}
export function endParticipant(storage = globalThis.localStorage) {
  const log = readLog(storage);
  return write({ activeId: null, participants: log.participants.map(p => p.id === log.activeId ? { ...p, ended: true } : p) }, storage);
}
export function recordEvent(type, value, storage = globalThis.localStorage) {
  if (remoteActive()) { recordRemote(type, value); return true; }
  try {
    const log = readLog(storage);
    if (!log.activeId) return false;
    const participants = log.participants.map(p => {
      if (p.id !== log.activeId || p.ended) return p;
      switch (type) {
        case 'intake_start': return { ...p, started: true };
        case 'intake_complete': return { ...p, started: true, completed: true, matchIds: [...new Set(value)] };
        case 'save': return { ...p, savedIds: [...new Set([...p.savedIds, value])] };
        case 'unsave': return { ...p, savedIds: p.savedIds.filter(id => id !== value) };
        case 'offer': return OFFERS.some(o => o.id === value) ? { ...p, offers: [...new Set([...p.offers, value])] } : p;
        case 'review': return { ...p, reviewSubmitted: true };
        default: return p;
      }
    });
    write({ ...log, participants }, storage);
    return true;
  } catch { return false; }
}
export function summarize(participants) {
  const completed = participants.filter(p => p.completed);
  return { reached: participants.length, started: participants.filter(p => p.started).length, completed: completed.length, relevant: completed.filter(p => p.matchIds.filter(id => p.savedIds.includes(id)).length >= 2).length, offers: Object.fromEntries(OFFERS.map(o => [o.id, completed.filter(p => p.offers.includes(o.id)).length])), reviews: participants.filter(p => p.reviewSubmitted).length };
}
export function toCsv(participants) {
  const headers = ['participant_id','reached_at','intake_started','intake_completed','matches_shown','matched_lawyers_saved','saved_two_or_more','more_matches_clicked','former_client_clicked','case_prep_clicked','sample_review_submitted','session_ended'];
  const rows = participants.map(p => { const saved = p.matchIds.filter(id => p.savedIds.includes(id)).length; return [p.id,p.reachedAt,+p.started,+p.completed,p.matchIds.length,saved,+(p.completed&&saved>=2),...OFFERS.map(o=>+p.offers.includes(o.id)),+p.reviewSubmitted,+p.ended]; });
  return [headers,...rows].map(row => row.join(',')).join('\r\n')+'\r\n';
}
