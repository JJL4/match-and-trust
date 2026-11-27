// Issue and consultation budget are required. Other preferences affect ranking.
// These weights are proposed prototype rules, not empirically validated.
export function findMatches(lawyers, answers) {
  const { issue, borough, language, budget, format } = answers;
  return lawyers.filter(lawyer =>
    lawyer.issues.includes(issue) && (budget === 'Any' || lawyer.fee <= Number(budget))
  ).map(lawyer => {
    const sameLanguage = language === 'No preference' || lawyer.languages.includes(language);
    const sameBorough = borough === 'Any borough' || lawyer.borough === borough;
    const sameFormat = format === 'Either' || lawyer.formats.includes(format);
    const score = 50 + (sameLanguage ? 25 : 0) + (sameBorough ? 15 : 0) + (sameFormat ? 10 : 0);
    return { ...lawyer, score, sameLanguage, sameBorough, sameFormat };
  }).sort((a, b) => b.score - a.score || a.fee - b.fee || a.id.localeCompare(b.id));
}
