// The existing public RPC returns at most the 100 newest approved, non-practice reviews.
export function summarizePublishedReviews(rows) {
  if (!Array.isArray(rows)) throw new Error('Invalid public review response');
  const count = rows.length;
  const ratings = rows.map(r => r.overall);
  if (ratings.some(n => !Number.isInteger(n) || n < 1 || n > 5)) throw new Error('Invalid public rating');
  return { count, average: count ? ratings.reduce((sum,n)=>sum+n,0)/count : null, capped: count >= 100 };
}
export function reviewSummaryText(summary) {
  if (!summary.count) return '0 reviews · Not yet rated';
  return `${summary.average.toFixed(1)}/5 · ${summary.count}${summary.capped?'+':''} ${summary.count===1?'review':'reviews'}${summary.capped?' (latest 100 ratings)':''}`;
}
