// Long text is stored either as plain text or as a rich-text document (JSON from the admin
// editor). Documents are rendered node by node, never as raw HTML, so only the node types
// and link schemes handled here can reach the page.

export type RichMark = { type: string; attrs?: Record<string, unknown> };
export type RichNode = {
  type: string;
  text?: string;
  attrs?: Record<string, unknown>;
  marks?: RichMark[];
  content?: RichNode[];
};

function isNode(v: unknown, depth = 0): v is RichNode {
  if (depth > 20 || typeof v !== "object" || v === null) return false;
  if (!("type" in v) || typeof v.type !== "string") return false;
  if ("text" in v && typeof v.text !== "string") return false;
  if ("content" in v) {
    if (!Array.isArray(v.content)) return false;
    return v.content.every((c) => isNode(c, depth + 1));
  }
  return true;
}

/** The stored document, or null when the value is plain text. */
export function parseRich(value: string | null | undefined): RichNode | null {
  if (!value || !value.trimStart().startsWith("{")) return null;
  try {
    const doc: unknown = JSON.parse(value);
    return isNode(doc) && doc.type === "doc" ? doc : null;
  } catch {
    return null;
  }
}

/** Only web and email links are allowed; anything else (javascript:, data:) is dropped. */
export function safeHref(href: unknown): string | null {
  if (typeof href !== "string") return null;
  return /^(https?:\/\/|mailto:)/i.test(href.trim()) ? href.trim() : null;
}

function nodeText(node: RichNode): string {
  if (node.type === "text") return node.text ?? "";
  if (node.type === "hardBreak") return "\n";
  return (node.content ?? []).map(nodeText).join("");
}

/** Plain text of a stored value, for places that cannot show formatting. */
export function richToPlain(value: string | null | undefined): string {
  const doc = parseRich(value);
  if (!doc) return value ?? "";
  return (doc.content ?? [])
    .map(nodeText)
    .filter((s) => s.trim())
    .join("\n\n");
}

/** Plain text as a document, one paragraph per blank-line-separated block. */
export function textToDoc(value: string): RichNode {
  const blocks = value.split(/\n{2,}/).filter((b) => b.trim());
  return {
    type: "doc",
    content: blocks.map((block) => {
      const lines = block.split("\n");
      const content: RichNode[] = [];
      lines.forEach((line, i) => {
        if (i > 0) content.push({ type: "hardBreak" });
        if (line) content.push({ type: "text", text: line });
      });
      return { type: "paragraph", content };
    }),
  };
}
