export const initialStudy = token => ({ token, revision: 1, synced: 0, started: false, completed: false, matchIds: [], savedIds: [], offers: [], review: false, finished: false });
export function nextStudy(s, type, value) {
  if (!s || s.finished) return s;
  let n;
  switch (type) {
    case 'intake_start': n = {...s, started: true}; break;
    case 'intake_complete': n = {...s, started: true, completed: true, matchIds: [...new Set(value)].slice(0, 3)}; break;
    case 'save': n = {...s, savedIds: [...new Set([...s.savedIds, value])]}; break;
    case 'unsave': n = {...s, savedIds: s.savedIds.filter(x => x !== value)}; break;
    case 'offer': if (!s.completed || !['more','client','pack'].includes(value)) return s; n = {...s, offers: [...new Set([...s.offers, value])]}; break;
    case 'review': n = {...s, review: true}; break;
    case 'finish': n = {...s, finished: true}; break;
    default: return s;
  }
  return JSON.stringify(n) === JSON.stringify(s) ? s : {...n, revision: s.revision + 1};
}
export function studyPayload(s) {
  return {p_token:s.token,p_revision:s.revision,p_started:s.started,p_completed:s.completed,
    p_shown:s.completed?s.matchIds.length:0,p_saved:s.completed?s.matchIds.filter(id=>s.savedIds.includes(id)).length:0,
    p_more:s.offers.includes('more'),p_client:s.offers.includes('client'),p_pack:s.offers.includes('pack'),p_review:s.review,p_finished:s.finished};
}
