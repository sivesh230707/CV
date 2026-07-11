"use client";

import * as React from "react";
import Link from "next/link";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Download, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Logo } from "@/components/layout/logo";
import {
  BasicsSection,
  EducationSection,
  ExperienceSection,
  ProjectsSection,
  SkillsSection,
} from "@/components/editor/sections";
import { ResumePreview } from "@/components/editor/preview";
import { AiToolsDialog } from "@/components/editor/ai-tools";
import { saveResumeAction } from "@/actions/resumes";
import { resumeDataSchema, type Resume, type ResumeData } from "@/types/resume";

type SaveState = "saved" | "saving" | "dirty" | "error";

export function EditorShell({
  resume,
  portfolioUrl,
  pdfUrl,
}: {
  resume: Resume;
  portfolioUrl: string;
  pdfUrl: string;
}) {
  const form = useForm<ResumeData>({
    resolver: zodResolver(resumeDataSchema),
    defaultValues: resume.data,
    mode: "onChange",
  });

  const [title, setTitle] = React.useState(resume.title);
  const [showGuides, setShowGuides] = React.useState(true);
  const [saveState, setSaveState] = React.useState<SaveState>("saved");
  const [preview, setPreview] = React.useState<ResumeData>(resume.data);

  const saveTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = React.useRef<{ title: string; data: ResumeData }>({
    title: resume.title,
    data: resume.data,
  });

  const scheduleSave = React.useCallback(() => {
    setSaveState("dirty");
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      setSaveState("saving");
      const result = await saveResumeAction(resume.id, {
        title: latest.current.title,
        data: latest.current.data,
      });
      if (result.ok) {
        setSaveState("saved");
      } else {
        setSaveState("error");
        toast.error(result.error);
      }
    }, 1200);
  }, [resume.id]);

  // Watch the form: feed the live preview and schedule autosaves.
  React.useEffect(() => {
    const subscription = form.watch((values) => {
      latest.current.data = values as ResumeData;
      setPreview(values as ResumeData);
      scheduleSave();
    });
    return () => subscription.unsubscribe();
  }, [form, scheduleSave]);

  React.useEffect(() => {
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, []);

  function onTitleChange(value: string) {
    setTitle(value);
    latest.current.title = value;
    scheduleSave();
  }

  return (
    <FormProvider {...form}>
      <div className="flex min-h-svh flex-col">
        {/* Editor header */}
        <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur">
          <div className="mx-auto flex h-14 max-w-[1500px] items-center gap-3 px-4">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Back to dashboard"
              render={<Link href="/dashboard" />}
            >
              <ArrowLeft className="size-4" />
            </Button>
            <Logo href="/dashboard" />
            <Input
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              aria-label="Résumé title"
              className="h-8 max-w-56 border-transparent bg-transparent font-medium shadow-none focus-visible:border-input"
            />
            <SaveIndicator state={saveState} />
            <div className="ml-auto flex items-center gap-2">
              <AiToolsDialog getData={() => latest.current.data} />
              <Button
                variant="outline"
                size="sm"
                render={<a href={portfolioUrl} target="_blank" rel="noreferrer" />}
              >
                <ExternalLink className="size-4" />
                <span className="hidden sm:inline">Portfolio</span>
              </Button>
              <Button size="sm" render={<a href={pdfUrl} download />}>
                <Download className="size-4" />
                <span className="hidden sm:inline">PDF</span>
              </Button>
              <ThemeToggle />
            </div>
          </div>
        </header>

        {/* Two panes: manuscript & proof */}
        <div className="mx-auto grid w-full max-w-[1500px] flex-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
          <main className="min-w-0 space-y-4 px-4 py-6 lg:overflow-y-auto lg:[height:calc(100svh-3.5rem)]">
            <BasicsSection />
            <ExperienceSection />
            <EducationSection />
            <SkillsSection />
            <ProjectsSection />
          </main>

          <aside className="drafting-desk min-w-0 border-t px-4 py-6 lg:overflow-y-auto lg:border-l lg:border-t-0 lg:[height:calc(100svh-3.5rem)]">
            <div className="mb-4 flex items-center justify-between">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                Proof
              </p>
              <div className="flex items-center gap-2">
                <Switch
                  id="guides"
                  checked={showGuides}
                  onCheckedChange={setShowGuides}
                />
                <Label
                  htmlFor="guides"
                  className="font-mono text-[11px] uppercase tracking-wider text-[var(--guide-strong)]"
                >
                  Guides
                </Label>
              </div>
            </div>
            <ResumePreview data={preview} showGuides={showGuides} />
            <p className="mt-4 text-center font-mono text-[10px] text-muted-foreground">
              Guides never appear in the exported PDF.
            </p>
          </aside>
        </div>
      </div>
    </FormProvider>
  );
}

function SaveIndicator({ state }: { state: SaveState }) {
  const text =
    state === "saved"
      ? "Saved"
      : state === "saving"
        ? "Saving…"
        : state === "dirty"
          ? "Editing…"
          : "Save failed";
  return (
    <span
      role="status"
      className={
        state === "error"
          ? "font-mono text-[11px] text-destructive"
          : state === "saving"
            ? "animate-pulse font-mono text-[11px] text-[var(--guide-strong)]"
            : "font-mono text-[11px] text-muted-foreground"
      }
    >
      {text}
    </span>
  );
}
