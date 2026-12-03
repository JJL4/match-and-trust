import { issues, boroughs, languages, budgets, formats } from './lawyers.js';
export const preferenceOptions = {issue:issues, borough:boroughs, language:languages, budget:budgets.map(String), format:formats};
export function cleanAnswers(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(preferenceOptions).filter(([key,options])=>options.includes(value[key])).map(([key])=>[key,value[key]]));
}
export function cleanSaved(value) {
  return Array.isArray(value) ? [...new Set(value.filter(id=>typeof id==='string' && /^real-[a-z0-9-]{1,80}$/.test(id)))] : [];
}
