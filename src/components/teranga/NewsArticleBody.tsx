import { Fragment } from "react";
import { parseNewsContent } from "@/lib/news-content";

export function NewsArticleBody({ content }: { content: string }) {
  return (
    <div className="mt-8 space-y-5 text-base leading-8 text-foreground md:text-lg">
      {parseNewsContent(content).map((block, index) => (
        <Fragment key={index}>
          {block.type === "heading" ? (
            <h2 className="pt-4 text-2xl font-semibold leading-snug text-primary-deep">
              {block.lines[0]}
            </h2>
          ) : block.type === "list" ? (
            <ul className="list-disc space-y-2 pl-6">
              {block.lines.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          ) : (
            <p className="whitespace-pre-line break-words">{block.lines.join("\n")}</p>
          )}
        </Fragment>
      ))}
    </div>
  );
}
