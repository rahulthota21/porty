import { EditorContent, useEditor } from "@tiptap/react";
import Image from "@tiptap/extension-image";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Code,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Redo2,
  SquareCode,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import { useRef } from "react";

import { parseRich, safeHref, textToDoc } from "@/lib/rich";
import { cn } from "@/lib/utils";

function Tool({
  icon: Icon,
  label,
  active = false,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "flex size-9 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground",
        active && "bg-secondary text-foreground",
      )}
    >
      <Icon className="size-4" />
    </button>
  );
}

/** Rich text editor. The value is a JSON document (or legacy plain text) stored as text. */
export default function RichEditor({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  // The editor keeps the callback it was created with; the ref always holds the latest one.
  const latest = useRef(onChange);
  latest.current = onChange;
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        underline: false,
        link: { openOnClick: false },
      }),
      Image,
    ],
    content: parseRich(value) ?? textToDoc(value),
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    editorProps: {
      attributes: {
        "aria-label": label,
        class:
          "min-h-32 px-3 py-2 text-sm leading-relaxed outline-hidden [&_img]:my-3 [&_img]:max-h-64 [&_img]:rounded-lg [&_img]:border [&_pre]:my-3 [&_pre]:rounded-lg [&_pre]:bg-muted [&_pre]:p-3 [&_pre]:font-mono [&_pre]:text-xs [&_blockquote]:border-l-2 [&_blockquote]:pl-3 [&_code]:font-mono [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:pl-5 [&_p+p]:mt-3 [&_ul]:list-disc [&_ul]:pl-5 [&_a]:text-primary [&_a]:underline",
      },
    },
    onUpdate: ({ editor: e }) => {
      const doc = e.getJSON();
      latest.current(e.getText().trim() === "" ? "" : JSON.stringify(doc));
    },
  });

  if (!editor) return <div className="h-44 rounded-md border bg-muted/40" />;

  const setLink = () => {
    const current: unknown = editor.getAttributes("link")["href"];
    const input = window.prompt("Link address (leave empty to remove)", String(current ?? ""));
    if (input === null) return;
    const href = safeHref(input);
    if (!href) editor.chain().focus().unsetLink().run();
    else editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
  };

  const addImage = () => {
    const input = window.prompt("Image address (copy it from Media, or paste any https link)");
    const src = safeHref(input);
    if (!src || !/^https?:/i.test(src)) return;
    const alt = window.prompt("Describe the image (alt text)") ?? "";
    editor.chain().focus().setImage({ src, alt }).run();
  };

  return (
    <div className="rounded-md border focus-within:ring-2 focus-within:ring-ring">
      <div className="flex flex-wrap gap-0.5 border-b p-1">
        <Tool
          icon={Bold}
          label="Bold"
          active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
        />
        <Tool
          icon={Italic}
          label="Italic"
          active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        />
        <Tool
          icon={Heading2}
          label="Heading"
          active={editor.isActive("heading", { level: 2 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        />
        <Tool
          icon={Heading3}
          label="Small heading"
          active={editor.isActive("heading", { level: 3 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        />
        <Tool
          icon={List}
          label="Bullet list"
          active={editor.isActive("bulletList")}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        />
        <Tool
          icon={ListOrdered}
          label="Numbered list"
          active={editor.isActive("orderedList")}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        />
        <Tool
          icon={Quote}
          label="Quote"
          active={editor.isActive("blockquote")}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        />
        <Tool
          icon={Code}
          label="Code"
          active={editor.isActive("code")}
          onClick={() => editor.chain().focus().toggleCode().run()}
        />
        <Tool
          icon={SquareCode}
          label="Code block"
          active={editor.isActive("codeBlock")}
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        />
        <Tool icon={ImagePlus} label="Image" onClick={addImage} />
        <Tool icon={Link2} label="Link" active={editor.isActive("link")} onClick={setLink} />
        <Tool icon={Undo2} label="Undo" onClick={() => editor.chain().focus().undo().run()} />
        <Tool icon={Redo2} label="Redo" onClick={() => editor.chain().focus().redo().run()} />
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
