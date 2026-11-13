export type NewsBlock = { type: "heading" | "paragraph" | "list"; lines: string[] };

/** A small, safe rich-text subset: headings, paragraphs and bulleted lists. HTML is never interpreted. */
export function parseNewsContent(content: string): NewsBlock[] {
  const blocks: NewsBlock[] = [];
  for (const raw of content.split(/\n\s*\n/)) {
    const lines = raw
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    if (!lines.length) continue;
    if (lines.length === 1 && lines[0]?.startsWith("## ")) {
      blocks.push({ type: "heading", lines: [lines[0].slice(3)] });
    } else if (lines.every((line) => line.startsWith("- "))) {
      blocks.push({ type: "list", lines: lines.map((line) => line.slice(2)) });
    } else {
      blocks.push({ type: "paragraph", lines });
    }
  }
  return blocks;
}
