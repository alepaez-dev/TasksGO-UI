import { matchRanges, sliceRanges, type MatchRange } from '../matchRanges';
import { textRunLayout } from './textRuns';

export interface HighlightPlan {
  byNode: WeakMap<object, MatchRange[]>;
  byText: Map<string, MatchRange[][]>;
  inTree: WeakSet<object>;
  byLabel: Map<string, MatchRange[]>;
}

export function buildHighlightPlan(
  source: string,
  query: string,
): { ast: unknown; plan: HighlightPlan } {
  const { runs, offsets, nodes, detached, labels, joined, ast } =
    textRunLayout(source);
  const plan: HighlightPlan = {
    byNode: new WeakMap(),
    byText: new Map(),
    inTree: new WeakSet(),
    byLabel: new Map(),
  };
  if (query === '') return { ast, plan };

  const global = matchRanges(joined, query);
  runs.forEach((text, index) => {
    plan.inTree.add(nodes[index]);
    const local = sliceRanges(global, offsets[index], text.length);
    if (local.length > 0) plan.byNode.set(nodes[index], local);
  });
  for (const run of detached) {
    const local = sliceRanges(global, run.offset, run.text.length);
    const occurrences = plan.byText.get(run.text) ?? [];
    occurrences.push(local);
    plan.byText.set(run.text, occurrences);
  }
  for (const label of labels) {
    const local = sliceRanges(global, label.offset, label.text.length);
    if (local.length > 0) plan.byLabel.set(label.text, local);
  }
  return { ast, plan };
}
