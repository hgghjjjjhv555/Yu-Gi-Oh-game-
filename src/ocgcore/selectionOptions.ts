/** Render selection state; ordered selections show the chosen position, not just a check mark. */
export function selectionOptions(labels: readonly string[], selected: readonly number[], ordered = false): string[] {
  return labels.map((label, index) => {
    const position = selected.indexOf(index);
    if (position < 0) return label;
    return `${ordered ? `${position + 1}. ` : ''}✓ ${label}`;
  });
}
