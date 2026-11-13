import { Fragment } from "react";

type NewsBlock = { type: "heading" | "paragraph" | "list"; lines: string[] };

/** A small, safe rich-text subset: headings, paragraphs and bulleted lists. HTML is never interpreted. */
export function parseNewsContent(content: string): NewsBlock[] {
  const blocks: NewsBlock[] = [];
  for (const raw of content.split(/\n\s*\n/)) {
    const lines = raw.split("\n").map((line) => line.trim()).filter(Boolean);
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

export function NewsArticleBody({ content }: { content: string }) {
  return (
    <div className="mt-8 space-y-5 text-base leading-8 text-foreground md:text-lg">
      {parseNewsContent(content).map((block, index) => (
        <Fragment key={index}>
          {block.type === "heading" ? (
            <h2 className="pt-4 text-2xl font-semibold leading-snug text-primary-deep">{block.lines[0]}</h2>
          ) : block.type === "list" ? (
            <ul className="list-disc space-y-2 pl-6">
              {block.lines.map((line) => <li key={line}>{line}</li>)}
            </ul>
          ) : (
            <p className="whitespace-pre-line break-words">{block.lines.join("\n")}</p>
          )}
        </Fragment>
      ))}
    </div>
  );
}
