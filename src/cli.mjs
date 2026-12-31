import { readFileSync } from 'node:fs';
import { filterEligibleItems, scorePriority, sortByPriorityAndFreshness } from './news.ts';
const file = process.argv[2];
if (!file) { console.error('Usage: node --experimental-strip-types src/cli.mjs <input.json> [reference ISO date]'); process.exit(2); }
const now = process.argv[3] ? Date.parse(process.argv[3]) : Date.now();
if (!Number.isFinite(now)) throw new Error('Invalid reference time');
const data = JSON.parse(readFileSync(file, 'utf8'));
if (!Array.isArray(data)) throw new Error('Expected an array of news items');
for (const item of data) {
  if (!item || ['title','description','url','sourceName'].some(k => typeof item[k] !== 'string')) throw new Error('Invalid news item');
}
const ranked = sortByPriorityAndFreshness(filterEligibleItems(data,now).map(i => ({...i, priority:scorePriority(i,[],now)})));
const unique = [...new Map(ranked.slice().reverse().map(i => [i.url,i])).values()];
console.log(JSON.stringify(sortByPriorityAndFreshness(unique),null,2));
