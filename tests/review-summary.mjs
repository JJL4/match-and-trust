import assert from 'node:assert/strict';
import {summarizePublishedReviews,reviewSummaryText} from '../src/reviewSummary.mjs';
const empty=summarizePublishedReviews([]);assert.equal(empty.average,null);assert.equal(reviewSummaryText(empty),'0 reviews · Not yet rated');
assert.equal(reviewSummaryText(summarizePublishedReviews([{overall:4},{overall:5}])),'4.5/5 · 2 reviews');
assert.equal(reviewSummaryText(summarizePublishedReviews([{overall:3}])),'3.0/5 · 1 review');
assert.equal(reviewSummaryText(summarizePublishedReviews(Array.from({length:100},()=>({overall:4})))),'4.0/5 · 100+ reviews (latest 100 ratings)');
assert.throws(()=>summarizePublishedReviews(null));assert.throws(()=>summarizePublishedReviews([{overall:0}]));
console.log('PASS: zero, one, multiple, capped and invalid public review summaries');
