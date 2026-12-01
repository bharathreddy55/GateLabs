import { readFileSync,writeFileSync } from 'node:fs';
import {addDiverseEditions} from './rrb-revision/diverse-editions.mjs';
const file='public/exams/rrb.json';
const bank=JSON.parse(readFileSync(file));
const drills=JSON.parse(readFileSync('public/exams/challenges/rrb.json'));
addDiverseEditions(bank,drills);
writeFileSync(file,JSON.stringify(bank,null,2)+'\n');
