import { SKELETON } from '../src/data/skeleton';

const ids = new Set(SKELETON.map((n) => n.id));
let bad = 0;
for (const n of SKELETON) {
  for (const p of n.prereqs) {
    if (!ids.has(p)) {
      console.log('MISSING', n.id, '->', p);
      bad++;
    }
  }
}
const dup = SKELETON.map((n) => n.id).filter((v, i, a) => a.indexOf(v) !== i);
console.log('nodes:', SKELETON.length, 'missing refs:', bad, 'dup ids:', dup);

const map = new Map(SKELETON.map((n) => [n.id, n]));
const state = new Map<string, number>();
let cyc = 0;
const dfs = (id: string, stack: string[]): boolean => {
  if (state.get(id) === 1) {
    console.log('CYCLE', stack.concat(id).join(' -> '));
    return false;
  }
  if (state.get(id) === 2) return true;
  state.set(id, 1);
  for (const p of map.get(id)!.prereqs) {
    if (!dfs(p, stack.concat(id))) return false;
  }
  state.set(id, 2);
  return true;
};
for (const n of SKELETON) if (!dfs(n.id, [])) cyc++;
console.log('cycles:', cyc);

const byStage: Record<string, number> = {};
for (const n of SKELETON) byStage[n.stage] = (byStage[n.stage] ?? 0) + 1;
console.log('by stage:', JSON.stringify(byStage));

// roots / leaves
const hasChild = new Set(SKELETON.flatMap((n) => n.prereqs));
console.log('roots:', SKELETON.filter((n) => n.prereqs.length === 0).map((n) => n.id));
console.log('leaves:', SKELETON.filter((n) => !hasChild.has(n.id)).map((n) => n.id));
