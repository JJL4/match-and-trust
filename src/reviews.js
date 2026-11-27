export const REVIEW_KEY = 'match-trust-reviews-v1';
export function loadReviews(storage) {
  try {
    const value = JSON.parse(storage.getItem(REVIEW_KEY) || '[]');
    return Array.isArray(value) ? value.filter(r => r && typeof r.id === 'string' && typeof r.lawyerId === 'string' && typeof r.alias === 'string' && typeof r.text === 'string' && Number.isInteger(r.rating) && r.rating >= 1 && r.rating <= 5 && ['pending','approved','rejected'].includes(r.status)) : [];
  } catch { return []; }
}
export function createReview({id, lawyerId, alias, rating, text, proofSelected, consent}) {
  if (!consent || !alias.trim() || alias.trim().length > 40 || text.trim().length < 10 || text.trim().length > 1000 || !Number.isInteger(rating) || rating < 1 || rating > 5) throw new Error('Complete all required fields and use 10–1000 characters of fictional feedback.');
  return {id, lawyerId, alias: alias.trim(), rating, text: text.trim(), proofSelected: Boolean(proofSelected), status:'pending'};
}
export function moderateReview(reviews, id, status) {
  if (!['approved','rejected'].includes(status)) return reviews;
  return reviews.map(r => r.id === id && r.status === 'pending' ? {...r,status} : r);
}
export function publishedReviews(reviews, lawyerId) {
  return reviews.filter(r => r.lawyerId === lawyerId && r.status === 'approved');
}
