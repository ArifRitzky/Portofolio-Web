// Items whose label or keywords contain every typed word; label matches come first.
export function search(items, query) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const hits = items.filter((i) => words.every((w) => `${i.label} ${i.words}`.toLowerCase().includes(w)))
  const inLabel = (i) => words.every((w) => i.label.toLowerCase().includes(w))
  return [...hits.filter(inLabel), ...hits.filter((i) => !inLabel(i))]
}
