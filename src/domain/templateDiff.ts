export interface TemplateDiff {
  added: string[];
  skipped: string[];
}

/** Compares the exercises I did with the ones planned. Order changes don't count. */
export function diffTemplate(planned: string[], done: string[]): TemplateDiff | null {
  // The same exercise can be in a workout twice, with two grips.
  const added = [...new Set(done)].filter((id) => !planned.includes(id));
  const skipped = planned.filter((id) => !done.includes(id));
  return added.length || skipped.length ? { added, skipped } : null;
}

/** Keeps the planned order, drops skipped exercises and puts the added ones at the end. */
export function applyDiff(planned: string[], { added, skipped }: TemplateDiff): string[] {
  return [...planned.filter((id) => !skipped.includes(id)), ...added.filter((id) => !planned.includes(id))];
}
