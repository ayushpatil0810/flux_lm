// Share the budget across documents, redistributing unused space from shorter ones.
export function artifactContext(
  sources: { title: string; content: string }[],
  limit = 120_000,
) {
  const ordered = [...sources].sort(
    (a, b) => a.content.length - b.content.length,
  );
  const headers = ordered.map(
    ({ title }) => "# " + title.slice(0, 200) + "\n\n",
  );
  const gap = "\n\n---\n\n";
  let left = limit - headers.join(gap).length;
  if (left < ordered.length)
    throw new Error("Too many sources for one artifact");
  return ordered
    .map(({ content }, i) => {
      const budget = Math.floor(left / (ordered.length - i));
      const sample =
        content.length <= budget
          ? content
          : budget < 12
            ? content.slice(0, budget)
            : [0, 0.5, 1]
                .map((fraction) => {
                  const width = Math.floor((budget - 6) / 3);
                  const start = Math.floor((content.length - width) * fraction);
                  return content.slice(start, start + width);
                })
                .join("\n…\n");
      left -= sample.length;
      return headers[i] + sample;
    })
    .join(gap);
}
