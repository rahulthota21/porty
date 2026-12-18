import type { ReactNode } from "react";

import { parseRich, safeHref, type RichNode } from "@/lib/rich";
import { cn } from "@/lib/utils";

function renderText(node: RichNode, key: number): ReactNode {
  let out: ReactNode = node.text ?? "";
  for (const mark of node.marks ?? []) {
    if (mark.type === "bold") out = <strong>{out}</strong>;
    else if (mark.type === "italic") out = <em>{out}</em>;
    else if (mark.type === "strike") out = <s>{out}</s>;
    else if (mark.type === "code")
      out = <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.9em]">{out}</code>;
    else if (mark.type === "link") {
      const href = safeHref(mark.attrs?.["href"]);
      if (href)
        out = (
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className="text-primary underline underline-offset-4"
          >
            {out}
          </a>
        );
    }
  }
  return <span key={key}>{out}</span>;
}

function renderNode(node: RichNode, key: number): ReactNode {
  const kids = (node.content ?? []).map(renderNode);
  switch (node.type) {
    case "text":
      return renderText(node, key);
    case "paragraph":
      return <p key={key}>{kids}</p>;
    case "heading":
      return node.attrs?.["level"] === 3 ? (
        <h4 key={key} className="text-lg font-semibold">
          {kids}
        </h4>
      ) : (
        <h3 key={key} className="text-xl font-semibold">
          {kids}
        </h3>
      );
    case "bulletList":
      return (
        <ul key={key} className="list-disc space-y-1 pl-6">
          {kids}
        </ul>
      );
    case "orderedList":
      return (
        <ol key={key} className="list-decimal space-y-1 pl-6">
          {kids}
        </ol>
      );
    case "listItem":
      return <li key={key}>{kids}</li>;
    case "blockquote":
      return (
        <blockquote key={key} className="border-l-2 pl-4 text-muted-foreground">
          {kids}
        </blockquote>
      );
    case "codeBlock":
      return (
        <pre key={key} className="overflow-x-auto rounded-lg border bg-muted p-4 font-mono text-sm">
          <code>{kids}</code>
        </pre>
      );
    case "image": {
      const src = safeHref(node.attrs?.["src"]);
      if (!src || !/^https?:/i.test(src)) return null;
      const alt = node.attrs?.["alt"];
      return (
        <img
          key={key}
          src={src}
          alt={typeof alt === "string" ? alt : ""}
          loading="lazy"
          className="w-full rounded-xl border bg-muted"
        />
      );
    }
    case "hardBreak":
      return <br key={key} />;
    case "horizontalRule":
      return <hr key={key} />;
    default:
      return <div key={key}>{kids}</div>;
  }
}

/** Long text from the database: a rich document when the admin formatted it, else plain text. */
export function RichText({ value, className }: { value: string; className?: string }) {
  const doc = parseRich(value);
  if (!doc) return <p className={cn("whitespace-pre-line", className)}>{value}</p>;
  return <div className={cn("space-y-4", className)}>{(doc.content ?? []).map(renderNode)}</div>;
}
