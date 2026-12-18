import { useQuery } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, Loader2, Plus, Upload, X } from "lucide-react";
import { lazy, Suspense, useId, useRef, useState, type KeyboardEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { getValue, rowsQuery, setValue, uploadMedia, type Field } from "@/lib/admin";
import { focalFromClick, focalPosition, formatFocal, parseFocal } from "@/lib/focal";
import { safeHex } from "@/lib/site";
import { errorText } from "./use-admin";

const RichEditor = lazy(() => import("./rich-editor"));

const str = (v: unknown) => (typeof v === "string" ? v : v == null ? "" : String(v));
const list = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];

function TagInput({
  id,
  value,
  onChange,
}: {
  id: string;
  value: string[];
  onChange: (v: string[]) => void;
}) {
  const [text, setText] = useState("");
  const add = () => {
    const tag = text.trim().replace(/,$/, "");
    if (tag && !value.includes(tag)) onChange([...value, tag]);
    setText("");
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      add();
    } else if (e.key === "Backspace" && !text && value.length) {
      onChange(value.slice(0, -1));
    }
  };
  return (
    <div className="flex min-h-10 flex-wrap items-center gap-1.5 rounded-md border px-2 py-1.5 focus-within:ring-2 focus-within:ring-ring">
      {value.map((tag) => (
        <span
          key={tag}
          className="inline-flex items-center gap-1 rounded-full border bg-secondary py-0.5 pl-2.5 pr-1 font-mono text-xs"
        >
          {tag}
          <button
            type="button"
            aria-label={`Remove ${tag}`}
            onClick={() => onChange(value.filter((t) => t !== tag))}
            className="rounded-full p-0.5 hover:bg-background"
          >
            <X className="size-3" />
          </button>
        </span>
      ))}
      <input
        id={id}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={onKey}
        onBlur={add}
        placeholder="Type and press Enter"
        className="min-w-24 flex-1 bg-transparent py-1 text-sm outline-hidden placeholder:text-muted-foreground"
      />
    </div>
  );
}

function LinesInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string[];
  onChange: (v: string[]) => void;
}) {
  return (
    <div className="space-y-2">
      {value.map((line, i) => (
        <div key={i} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
          <Textarea
            aria-label={`${label} ${i + 1}`}
            rows={2}
            value={line}
            onChange={(e) => onChange(value.map((l, j) => (j === i ? e.target.value : l)))}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Remove ${label.toLowerCase()} ${i + 1}`}
            onClick={() => onChange(value.filter((_, j) => j !== i))}
          >
            <X className="size-4" />
          </Button>
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={() => onChange([...value, ""])}>
        <Plus className="size-4" /> Add line
      </Button>
    </div>
  );
}

type Result = { label: string; value: string };

function ResultsInput({ value, onChange }: { value: unknown; onChange: (v: Result[]) => void }) {
  const rows: Result[] = Array.isArray(value)
    ? value.map((r: unknown) => {
        const o = typeof r === "object" && r !== null ? (r as Record<string, unknown>) : {};
        return { label: str(o["label"]), value: str(o["value"]) };
      })
    : [];
  const set = (i: number, patch: Partial<Result>) =>
    onChange(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  return (
    <div className="space-y-2">
      {rows.map((r, i) => (
        <div key={i} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] gap-2">
          <Input
            aria-label={`Result ${i + 1} value`}
            placeholder="Value, e.g. 91.4%"
            value={r.value}
            onChange={(e) => set(i, { value: e.target.value })}
          />
          <Input
            aria-label={`Result ${i + 1} label`}
            placeholder="Label, e.g. Sensitivity"
            value={r.label}
            onChange={(e) => set(i, { label: e.target.value })}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Remove result ${i + 1}`}
            onClick={() => onChange(rows.filter((_, j) => j !== i))}
          >
            <X className="size-4" />
          </Button>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => onChange([...rows, { label: "", value: "" }])}
      >
        <Plus className="size-4" /> Add result
      </Button>
    </div>
  );
}

function FileInput({
  id,
  image,
  webp,
  value,
  onChange,
}: {
  id: string;
  image: boolean;
  webp?: number;
  value: string;
  onChange: (v: string | null) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const pick = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      onChange(await uploadMedia(file, webp));
      toast.success("Uploaded");
    } catch (e) {
      toast.error(errorText(e));
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };
  return (
    <div className="space-y-2">
      {image && value && (
        <img
          src={value}
          alt="Current image"
          className="max-h-40 rounded-lg border bg-muted object-contain"
        />
      )}
      <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] gap-2">
        <Input
          id={id}
          value={value}
          placeholder="Upload a file or paste a link"
          onChange={(e) => onChange(e.target.value)}
        />
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          onClick={() => input.current?.click()}
        >
          {busy ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
          Upload
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Clear"
          disabled={!value}
          onClick={() => onChange(null)}
        >
          <X className="size-4" />
        </Button>
      </div>
      <input
        ref={input}
        type="file"
        hidden
        accept={image ? "image/*" : "application/pdf,image/*"}
        onChange={(e) => void pick(e.target.files?.[0])}
      />
    </div>
  );
}

function ColorInput({
  id,
  value,
  required,
  onChange,
}: {
  id: string;
  value: string;
  required: boolean;
  onChange: (v: string | null) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <input
        type="color"
        aria-label="Pick a color"
        value={safeHex(value)}
        onChange={(e) => onChange(e.target.value.toUpperCase())}
        className="size-10 shrink-0 cursor-pointer rounded-md border bg-transparent p-1"
      />
      <Input
        id={id}
        value={value}
        placeholder={required ? "#0F766E" : "Uses the site accent"}
        onChange={(e) => onChange(e.target.value)}
        className="max-w-40 font-mono"
      />
      {!required && value && (
        <Button type="button" variant="ghost" size="sm" onClick={() => onChange(null)}>
          Clear
        </Button>
      )}
    </div>
  );
}

type Col = { key: string; label: string; long?: boolean };

const COMPONENT_COLS: Col[] = [
  { key: "name", label: "Name" },
  { key: "role", label: "Short role" },
  { key: "tech", label: "Tech badge (optional)" },
];
const DECISION_COLS: Col[] = [
  { key: "question", label: "Question" },
  { key: "decision", label: "Decision", long: true },
  { key: "alternatives", label: "Alternatives considered", long: true },
  { key: "reasoning", label: "Reasoning", long: true },
  { key: "tradeoff", label: "Trade-off", long: true },
];

/** A list of small records kept inside a JSON column: add, edit, move up/down, remove. */
function ObjectListInput({
  value,
  onChange,
  cols,
  noun,
}: {
  value: unknown;
  onChange: (v: Record<string, string>[]) => void;
  cols: Col[];
  noun: string;
}) {
  const rows: Record<string, string>[] = Array.isArray(value)
    ? value.map((r: unknown) => {
        const o = typeof r === "object" && r !== null ? (r as Record<string, unknown>) : {};
        return Object.fromEntries(cols.map((c) => [c.key, str(o[c.key])]));
      })
    : [];
  const set = (i: number, key: string, v: string) =>
    onChange(rows.map((r, j) => (j === i ? { ...r, [key]: v } : r)));
  const move = (i: number, to: number) => {
    const next = [...rows];
    const [item] = next.splice(i, 1);
    if (!item) return;
    next.splice(to, 0, item);
    onChange(next);
  };
  return (
    <div className="space-y-3">
      {rows.map((r, i) => (
        <div key={i} className="space-y-2 rounded-xl border p-3">
          <div className="flex items-center gap-1">
            <span className="label-mono mr-auto">
              {noun} {i + 1}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Move ${noun} ${i + 1} up`}
              disabled={i === 0}
              onClick={() => move(i, i - 1)}
            >
              <ArrowUp className="size-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Move ${noun} ${i + 1} down`}
              disabled={i === rows.length - 1}
              onClick={() => move(i, i + 1)}
            >
              <ArrowDown className="size-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Remove ${noun} ${i + 1}`}
              onClick={() => onChange(rows.filter((_, j) => j !== i))}
            >
              <X className="size-4" />
            </Button>
          </div>
          {cols.map((c) =>
            c.long ? (
              <Textarea
                key={c.key}
                rows={2}
                aria-label={`${noun} ${i + 1} ${c.label}`}
                placeholder={c.label}
                value={r[c.key] ?? ""}
                onChange={(e) => set(i, c.key, e.target.value)}
              />
            ) : (
              <Input
                key={c.key}
                aria-label={`${noun} ${i + 1} ${c.label}`}
                placeholder={c.label}
                value={r[c.key] ?? ""}
                onChange={(e) => set(i, c.key, e.target.value)}
              />
            ),
          )}
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => onChange([...rows, Object.fromEntries(cols.map((c) => [c.key, ""]))])}
      >
        <Plus className="size-4" /> Add {noun.toLowerCase()}
      </Button>
    </div>
  );
}

const NONE = "__none__";

function ProjectSelect({
  id,
  value,
  onChange,
  table = "projects",
  labelField = "title",
}: {
  id: string;
  value: string;
  onChange: (v: string | null) => void;
  table?: string;
  labelField?: string;
}) {
  const { data } = useQuery(rowsQuery(table));
  return (
    <Select value={value || NONE} onValueChange={(v) => onChange(v === NONE ? null : v)}>
      <SelectTrigger id={id}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={NONE}>None</SelectItem>
        {(data ?? []).map((p) => (
          <SelectItem key={p.id} value={p.id}>
            {str(p[labelField])}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

const CROPS = [
  ["aspect-[2/3] rounded-md", "Poster"],
  ["aspect-square rounded-md", "Square"],
  ["aspect-square rounded-full", "Round"],
] as const;

/** Click the picture to choose the point that must stay in view when it is cropped. */
function FocalInput({
  src,
  value,
  onChange,
}: {
  src: string;
  value: string;
  onChange: (v: string | null) => void;
}) {
  if (!src) return <p className="text-sm text-muted-foreground">Add an image first.</p>;
  const { x, y } = parseFocal(value);
  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const step: Record<string, [number, number]> = {
      ArrowLeft: [-2, 0],
      ArrowRight: [2, 0],
      ArrowUp: [0, -2],
      ArrowDown: [0, 2],
    };
    const move = step[e.key];
    if (!move) return;
    e.preventDefault();
    onChange(formatFocal(x + move[0], y + move[1]));
  };
  return (
    <div className="space-y-3">
      <div className="relative inline-block max-w-full overflow-hidden rounded-lg border bg-muted align-top">
        <img src={src} alt="" draggable={false} className="block max-h-72 max-w-full" />
        <button
          type="button"
          data-testid="focal-picker"
          aria-label={`Focal point: ${x}% across, ${y}% down. Click the picture or use the arrow keys.`}
          onClick={(e) => {
            if (e.detail === 0) return; // keyboard activation carries no position
            const p = focalFromClick(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect());
            onChange(formatFocal(p.x, p.y));
          }}
          onKeyDown={onKey}
          className="absolute inset-0 cursor-crosshair focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
        >
          <span
            aria-hidden
            className="pointer-events-none absolute size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-primary ring-2 ring-primary/40"
            style={{ left: `${x}%`, top: `${y}%` }}
          />
        </button>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        {CROPS.map(([shape, name]) => (
          <figure key={name} className="text-center">
            <img
              src={src}
              alt=""
              className={`w-14 border object-cover ${shape}`}
              style={{ objectPosition: focalPosition(value) }}
            />
            <figcaption className="mt-1 text-[0.625rem] text-muted-foreground">{name}</figcaption>
          </figure>
        ))}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={!value}
          onClick={() => onChange(null)}
        >
          Reset to center
        </Button>
      </div>
    </div>
  );
}

function FieldInput({
  field,
  row,
  value,
  onChange,
}: {
  field: Field;
  row: Record<string, unknown>;
  value: unknown;
  onChange: (v: unknown) => void;
}) {
  const id = useId();
  const label = (
    <Label htmlFor={id} className="text-sm font-medium">
      {field.label}
      {field.required && <span className="text-destructive"> *</span>}
    </Label>
  );
  let control;
  switch (field.kind) {
    case "switch":
      return (
        <div className="flex items-center justify-between gap-4 rounded-md border px-3 py-2.5">
          {label}
          <Switch id={id} checked={value === true} onCheckedChange={onChange} />
        </div>
      );
    case "textarea":
      control = (
        <Textarea id={id} rows={3} value={str(value)} onChange={(e) => onChange(e.target.value)} />
      );
      break;
    case "mono":
      control = (
        <Textarea
          id={id}
          rows={6}
          value={str(value)}
          onChange={(e) => onChange(e.target.value)}
          className="font-mono text-xs"
        />
      );
      break;
    case "rich":
      control = (
        <Suspense fallback={<div className="h-44 rounded-md border bg-muted/40" />}>
          <RichEditor value={str(value)} onChange={onChange} label={field.label} />
        </Suspense>
      );
      break;
    case "number":
      control = (
        <Input
          id={id}
          type="number"
          inputMode="numeric"
          value={str(value)}
          onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
          className="max-w-40"
        />
      );
      break;
    case "date":
      control = (
        <Input
          id={id}
          type="date"
          value={str(value)}
          onChange={(e) => onChange(e.target.value || null)}
          className="max-w-52"
        />
      );
      break;
    case "tags":
      control = <TagInput id={id} value={list(value)} onChange={onChange} />;
      break;
    case "lines":
      control = <LinesInput label={field.label} value={list(value)} onChange={onChange} />;
      break;
    case "results":
      control = <ResultsInput value={value} onChange={onChange} />;
      break;
    case "image":
    case "file":
      control = (
        <FileInput
          id={id}
          image={field.kind === "image"}
          {...(field.webp ? { webp: field.webp } : {})}
          value={str(value)}
          onChange={onChange}
        />
      );
      break;
    case "color":
      control = (
        <ColorInput
          id={id}
          value={str(value)}
          required={field.required === true}
          onChange={onChange}
        />
      );
      break;
    case "select":
      control = (
        <Select value={str(value)} onValueChange={onChange}>
          <SelectTrigger id={id}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(field.options ?? []).map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      );
      break;
    case "project":
      control = <ProjectSelect id={id} value={str(value)} onChange={onChange} />;
      break;
    case "category":
      control = (
        <ProjectSelect
          id={id}
          value={str(value)}
          onChange={onChange}
          table="uses_categories"
          labelField="name"
        />
      );
      break;
    case "focal":
      control = (
        <FocalInput src={str(row[field.of ?? ""])} value={str(value)} onChange={onChange} />
      );
      break;
    case "ref":
      control = (
        <ProjectSelect
          id={id}
          value={str(value)}
          onChange={onChange}
          table={field.ref?.table ?? "projects"}
          labelField={field.ref?.label ?? "title"}
        />
      );
      break;
    case "components":
      control = (
        <ObjectListInput value={value} onChange={onChange} cols={COMPONENT_COLS} noun="Component" />
      );
      break;
    case "decisions":
      control = (
        <ObjectListInput value={value} onChange={onChange} cols={DECISION_COLS} noun="Decision" />
      );
      break;
    default:
      control = <Input id={id} value={str(value)} onChange={(e) => onChange(e.target.value)} />;
  }
  return (
    <div className="space-y-1.5">
      {label}
      {control}
      {field.help && <p className="text-xs text-muted-foreground">{field.help}</p>}
    </div>
  );
}

/** Renders one input per field for a row; JSON columns appear as ordinary fields. */
export function RowForm({
  fields,
  row,
  onChange,
}: {
  fields: Field[];
  row: Record<string, unknown>;
  onChange: (row: Record<string, unknown>) => void;
}) {
  return (
    <div className="space-y-5">
      {fields.map((f) => (
        <div key={`${f.json ?? ""}.${f.name}`} className="space-y-5">
          {f.group && <h3 className="label-mono border-t pt-5">{f.group}</h3>}
          <FieldInput
            field={f}
            row={row}
            value={getValue(row, f)}
            onChange={(v) => onChange(setValue(row, f, v))}
          />
        </div>
      ))}
    </div>
  );
}
