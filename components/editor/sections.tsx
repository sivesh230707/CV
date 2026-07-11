"use client";

import * as React from "react";
import {
  Controller,
  useController,
  useFieldArray,
  useFormContext,
  type Control,
  type FieldPath,
} from "react-hook-form";
import { nanoid } from "nanoid";
import {
  ChevronDown,
  GripHorizontal,
  Plus,
  Sparkles,
  Trash2,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { RichText } from "@/components/editor/rich-text";
import { aiAchievements, aiSummary } from "@/actions/ai";
import type { ResumeData } from "@/types/resume";
import { cn } from "@/lib/utils";

/* ── Controlled inputs ─────────────────────────────────────────────── */
/*
  RHF `register` leaves inputs uncontrolled and writes their value via ref;
  Base UI's Input flags that as "changing default value after init". These
  wrappers bind through `useController` so the inputs are properly
  controlled — no warning, and the live preview stays in sync.
*/

type FieldName = FieldPath<ResumeData>;

function CInput({
  name,
  ...props
}: { name: FieldName } & Omit<
  React.ComponentProps<typeof Input>,
  "name" | "value" | "defaultValue" | "onChange" | "onBlur"
>) {
  const { control } = useFormContext<ResumeData>();
  const { field } = useController({ control, name });
  return (
    <Input
      {...props}
      name={field.name}
      value={typeof field.value === "string" ? field.value : ""}
      onChange={field.onChange}
      onBlur={field.onBlur}
    />
  );
}

function CTextarea({
  name,
  ...props
}: { name: FieldName } & Omit<
  React.ComponentProps<typeof Textarea>,
  "name" | "value" | "defaultValue" | "onChange" | "onBlur"
>) {
  const { control } = useFormContext<ResumeData>();
  const { field } = useController({ control, name });
  return (
    <Textarea
      {...props}
      name={field.name}
      value={typeof field.value === "string" ? field.value : ""}
      onChange={field.onChange}
      onBlur={field.onBlur}
    />
  );
}

/* ── Shared section chrome ─────────────────────────────────────────── */

export function Section({
  index,
  title,
  hint,
  children,
  defaultOpen = true,
}: {
  index: string;
  title: string;
  hint?: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = React.useState(defaultOpen);
  return (
    <section className="rounded-lg border bg-card">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-3 px-4 py-3 text-left"
        aria-expanded={open}
      >
        <span className="font-mono text-[11px] text-[var(--guide-strong)]">
          {index}
        </span>
        <span className="font-medium">{title}</span>
        {hint && (
          <span className="hidden text-xs text-muted-foreground sm:inline">
            {hint}
          </span>
        )}
        <ChevronDown
          className={cn(
            "ml-auto size-4 text-muted-foreground transition-transform",
            open && "rotate-180"
          )}
        />
      </button>
      {open && <div className="border-t px-4 py-4">{children}</div>}
    </section>
  );
}

function Field({
  label,
  htmlFor,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("grid gap-1.5", className)}>
      <Label htmlFor={htmlFor} className="text-xs text-muted-foreground">
        {label}
      </Label>
      {children}
    </div>
  );
}

/** Comma-separated list input bound to a string[] field. */
function ListInput({
  control,
  name,
  placeholder,
  label,
}: {
  control: Control<ResumeData>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  name: any;
  placeholder?: string;
  label: string;
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <Field label={label}>
          <ListField
            placeholder={placeholder}
            value={field.value as string[]}
            onCommit={(items) => field.onChange(items)}
          />
        </Field>
      )}
    />
  );
}

/**
 * Controlled text input for a comma-separated list. Editing stays as raw
 * text so trailing commas type naturally; the parsed string[] is committed
 * to the form on blur. Kept controlled (no defaultValue) so re-renders from
 * elsewhere in the form don't warn.
 */
function ListField({
  value,
  onCommit,
  placeholder,
}: {
  value: string[];
  onCommit: (items: string[]) => void;
  placeholder?: string;
}) {
  const [text, setText] = React.useState(value.join(", "));

  // Reflect external changes (e.g. AI-populated fields) when not focused.
  const joined = value.join(", ");
  const ref = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => {
    if (document.activeElement !== ref.current) setText(joined);
  }, [joined]);

  return (
    <Input
      ref={ref}
      placeholder={placeholder}
      value={text}
      onChange={(e) => setText(e.target.value)}
      onBlur={() =>
        onCommit(
          text
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        )
      }
    />
  );
}

function AddButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <Button type="button" variant="outline" size="sm" onClick={onClick}>
      <Plus className="size-4" />
      {label}
    </Button>
  );
}

function RemoveButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={label}
      onClick={onClick}
      className="text-muted-foreground hover:text-destructive"
    >
      <Trash2 className="size-4" />
    </Button>
  );
}

/* ── Basics ────────────────────────────────────────────────────────── */

export function BasicsSection() {
  const { control, getValues, setValue } =
    useFormContext<ResumeData>();
  const [drafting, setDrafting] = React.useState(false);

  async function draftSummary() {
    setDrafting(true);
    const result = await aiSummary(getValues(), getValues("basics.headline"));
    setDrafting(false);
    if (result.ok) {
      setValue("basics.summary", `<p>${result.content}</p>`, {
        shouldDirty: true,
      });
      toast.success("Summary drafted");
    } else {
      toast.error(result.error);
    }
  }

  return (
    <Section index="§1" title="Basics" hint="Name, contact, summary">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" htmlFor="fullName">
          <CInput id="fullName" name="basics.fullName" />
        </Field>
        <Field label="Headline" htmlFor="headline">
          <CInput
            id="headline"
            placeholder="Product Engineer · Design systems"
            name="basics.headline"
          />
        </Field>
        <Field label="Email" htmlFor="email">
          <CInput id="email" type="email" name="basics.email" />
        </Field>
        <Field label="Phone" htmlFor="phone">
          <CInput id="phone" name="basics.phone" />
        </Field>
        <Field label="Location" htmlFor="location">
          <CInput id="location" name="basics.location" />
        </Field>
        <Field label="Website" htmlFor="website">
          <CInput id="website" placeholder="https://…" name="basics.website" />
        </Field>
        <Field label="LinkedIn" htmlFor="linkedin">
          <CInput id="linkedin" placeholder="https://linkedin.com/in/…" name="basics.linkedin" />
        </Field>
        <Field label="GitHub" htmlFor="github">
          <CInput id="github" placeholder="https://github.com/…" name="basics.github" />
        </Field>
      </div>
      <div className="mt-4 grid gap-1.5">
        <div className="flex items-center justify-between">
          <Label className="text-xs text-muted-foreground">
            Professional summary
          </Label>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={drafting}
            onClick={draftSummary}
            className="text-[var(--guide-strong)]"
          >
            <Sparkles className={cn("size-3.5", drafting && "animate-pulse")} />
            {drafting ? "Drafting…" : "Draft with AI"}
          </Button>
        </div>
        <Controller
          control={control}
          name="basics.summary"
          render={({ field }) => (
            <RichText
              value={field.value}
              onChange={field.onChange}
              placeholder="Two or three sentences on who you are and what you're best at."
              ariaLabel="Professional summary"
            />
          )}
        />
      </div>
    </Section>
  );
}

/* ── Experience ────────────────────────────────────────────────────── */

export function ExperienceSection() {
  const { control } = useFormContext<ResumeData>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "experience",
  });

  return (
    <Section index="§2" title="Experience" hint="Most recent first">
      <div className="space-y-4">
        {fields.map((field, i) => (
          <ExperienceItem key={field.id} index={i} onRemove={() => remove(i)} />
        ))}
        <AddButton
          label="Add role"
          onClick={() =>
            append({
              id: nanoid(8),
              company: "",
              role: "",
              location: "",
              startDate: "",
              endDate: "",
              current: false,
              highlights: "",
            })
          }
        />
      </div>
    </Section>
  );
}

function ExperienceItem({
  index,
  onRemove,
}: {
  index: number;
  onRemove: () => void;
}) {
  const { control, getValues, setValue } =
    useFormContext<ResumeData>();
  const [notesOpen, setNotesOpen] = React.useState(false);
  const [notes, setNotes] = React.useState("");
  const [generating, setGenerating] = React.useState(false);

  async function generateBullets() {
    setGenerating(true);
    const role = getValues(`experience.${index}.role`);
    const result = await aiAchievements(role, notes);
    setGenerating(false);
    if (result.ok) {
      setValue(`experience.${index}.highlights`, result.content, {
        shouldDirty: true,
      });
      setNotesOpen(false);
      setNotes("");
      toast.success("Bullets generated");
    } else {
      toast.error(result.error);
    }
  }

  return (
    <div className="rounded-md border border-dashed p-4">
      <div className="flex items-center justify-between gap-2">
        <GripHorizontal className="size-4 text-muted-foreground/50" />
        <RemoveButton onClick={onRemove} label="Remove role" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Company">
          <CInput name={`experience.${index}.company`} />
        </Field>
        <Field label="Role">
          <CInput name={`experience.${index}.role`} />
        </Field>
        <Field label="Location">
          <CInput name={`experience.${index}.location`} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Start">
            <CInput placeholder="2022-03" name={`experience.${index}.startDate`} />
          </Field>
          <Field label="End">
            <CInput placeholder="2024-06" name={`experience.${index}.endDate`} />
          </Field>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <Controller
          control={control}
          name={`experience.${index}.current`}
          render={({ field }) => (
            <Switch
              id={`current-${index}`}
              checked={field.value}
              onCheckedChange={field.onChange}
            />
          )}
        />
        <Label htmlFor={`current-${index}`} className="text-xs">
          I currently work here
        </Label>
      </div>
      <div className="mt-4 grid gap-1.5">
        <div className="flex items-center justify-between">
          <Label className="text-xs text-muted-foreground">Highlights</Label>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setNotesOpen(true)}
            className="text-[var(--guide-strong)]"
          >
            <Wand2 className="size-3.5" />
            Bullets from notes
          </Button>
        </div>
        <Controller
          control={control}
          name={`experience.${index}.highlights`}
          render={({ field }) => (
            <RichText
              value={field.value}
              onChange={field.onChange}
              placeholder="What did you ship, improve, or lead? Use a bullet list."
              ariaLabel="Role highlights"
            />
          )}
        />
      </div>

      <Dialog open={notesOpen} onOpenChange={setNotesOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">
              Achievement generator
            </DialogTitle>
            <DialogDescription>
              Jot rough notes about what you did in this role — the AI turns
              them into achievement-led bullets.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={6}
            placeholder={
              "e.g. rebuilt the checkout, fewer support tickets, mentored 2 juniors, launch was on time"
            }
          />
          <DialogFooter>
            <Button variant="ghost" onClick={() => setNotesOpen(false)}>
              Cancel
            </Button>
            <Button onClick={generateBullets} disabled={generating}>
              <Sparkles className="size-4" />
              {generating ? "Generating…" : "Generate bullets"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ── Education ─────────────────────────────────────────────────────── */

export function EducationSection() {
  const { control } = useFormContext<ResumeData>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "education",
  });

  return (
    <Section index="§3" title="Education">
      <div className="space-y-4">
        {fields.map((field, i) => (
          <div key={field.id} className="rounded-md border border-dashed p-4">
            <div className="flex justify-end">
              <RemoveButton onClick={() => remove(i)} label="Remove education" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Institution">
                <CInput name={`education.${i}.institution`} />
              </Field>
              <Field label="Degree">
                <CInput placeholder="B.S." name={`education.${i}.degree`} />
              </Field>
              <Field label="Field of study">
                <CInput name={`education.${i}.field`} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Start">
                  <CInput placeholder="2013" name={`education.${i}.startDate`} />
                </Field>
                <Field label="End">
                  <CInput placeholder="2017" name={`education.${i}.endDate`} />
                </Field>
              </div>
            </div>
            <div className="mt-4">
              <Field label="Details">
                <CInput
                  placeholder="Honors, focus area, activities"
                  name={`education.${i}.details`}
                />
              </Field>
            </div>
          </div>
        ))}
        <AddButton
          label="Add education"
          onClick={() =>
            append({
              id: nanoid(8),
              institution: "",
              degree: "",
              field: "",
              startDate: "",
              endDate: "",
              details: "",
            })
          }
        />
      </div>
    </Section>
  );
}

/* ── Skills ────────────────────────────────────────────────────────── */

export function SkillsSection() {
  const { control } = useFormContext<ResumeData>();
  const { fields, append, remove } = useFieldArray({ control, name: "skills" });

  return (
    <Section index="§4" title="Skills" hint="Grouped by category">
      <div className="space-y-4">
        {fields.map((field, i) => (
          <div
            key={field.id}
            className="grid gap-3 rounded-md border border-dashed p-4 sm:grid-cols-[1fr_2fr_auto] sm:items-end"
          >
            <Field label="Category">
              <CInput placeholder="Frontend" name={`skills.${i}.category`} />
            </Field>
            <ListInput
              control={control}
              name={`skills.${i}.items`}
              label="Skills (comma-separated)"
              placeholder="TypeScript, React, Next.js"
            />
            <RemoveButton onClick={() => remove(i)} label="Remove skill group" />
          </div>
        ))}
        <AddButton
          label="Add skill group"
          onClick={() => append({ id: nanoid(8), category: "", items: [] })}
        />
      </div>
    </Section>
  );
}

/* ── Projects ──────────────────────────────────────────────────────── */

export function ProjectsSection() {
  const { control } = useFormContext<ResumeData>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "projects",
  });

  return (
    <Section index="§5" title="Projects" hint="Side work worth showing">
      <div className="space-y-4">
        {fields.map((field, i) => (
          <div key={field.id} className="rounded-md border border-dashed p-4">
            <div className="flex justify-end">
              <RemoveButton onClick={() => remove(i)} label="Remove project" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name">
                <CInput name={`projects.${i}.name`} />
              </Field>
              <Field label="URL">
                <CInput placeholder="https://…" name={`projects.${i}.url`} />
              </Field>
            </div>
            <div className="mt-4 grid gap-4">
              <Field label="Description">
                <CTextarea rows={2} name={`projects.${i}.description`} />
              </Field>
              <ListInput
                control={control}
                name={`projects.${i}.tech`}
                label="Tech (comma-separated)"
                placeholder="React, Canvas, Vite"
              />
            </div>
          </div>
        ))}
        <AddButton
          label="Add project"
          onClick={() =>
            append({
              id: nanoid(8),
              name: "",
              description: "",
              url: "",
              tech: [],
            })
          }
        />
      </div>
    </Section>
  );
}
