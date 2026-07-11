"use client";

import * as React from "react";
import { Check, ClipboardCopy, ScanSearch, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { aiCoverLetter, aiKeywords, type KeywordReport } from "@/actions/ai";
import type { ResumeData } from "@/types/resume";

/**
 * Job-targeting tools: paste a job description once, then check keyword
 * coverage or draft a cover letter against it.
 */
export function AiToolsDialog({ getData }: { getData: () => ResumeData }) {
  const [jd, setJd] = React.useState("");
  const [report, setReport] = React.useState<KeywordReport | null>(null);
  const [letter, setLetter] = React.useState("");
  const [busy, setBusy] = React.useState<"keywords" | "letter" | null>(null);

  async function runKeywords() {
    setBusy("keywords");
    const result = await aiKeywords(getData(), jd);
    setBusy(null);
    if (result.ok) setReport(result.report);
    else toast.error(result.error);
  }

  async function runLetter() {
    setBusy("letter");
    const result = await aiCoverLetter(getData(), jd);
    setBusy(null);
    if (result.ok) setLetter(result.content);
    else toast.error(result.error);
  }

  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button variant="outline" size="sm">
            <ScanSearch className="size-4" />
            Target a job
          </Button>
        }
      />
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">
            Target a job
          </DialogTitle>
          <DialogDescription>
            Paste the job description, then check your keyword coverage or
            draft a cover letter grounded in this résumé.
          </DialogDescription>
        </DialogHeader>

        <Textarea
          value={jd}
          onChange={(e) => setJd(e.target.value)}
          rows={6}
          placeholder="Paste the job description here…"
          aria-label="Job description"
        />

        <Tabs defaultValue="keywords" className="mt-2">
          <TabsList>
            <TabsTrigger value="keywords">Keyword coverage</TabsTrigger>
            <TabsTrigger value="letter">Cover letter</TabsTrigger>
          </TabsList>

          <TabsContent value="keywords" className="space-y-4 pt-3">
            <Button
              size="sm"
              onClick={runKeywords}
              disabled={busy !== null || !jd.trim()}
            >
              <ScanSearch className="size-4" />
              {busy === "keywords" ? "Checking…" : "Check coverage"}
            </Button>
            {report && (
              <div className="space-y-3">
                <div>
                  <p className="mb-1.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                    Covered by your résumé
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {report.present.length === 0 && (
                      <p className="text-sm text-muted-foreground">
                        No matches yet.
                      </p>
                    )}
                    {report.present.map((kw) => (
                      <Badge key={kw} variant="secondary" className="gap-1">
                        <Check className="size-3 text-primary" />
                        {kw}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="mb-1.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                    Missing — consider adding
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {report.missing.length === 0 && (
                      <p className="text-sm text-muted-foreground">
                        Nothing missing — strong match.
                      </p>
                    )}
                    {report.missing.map((kw) => (
                      <Badge
                        key={kw}
                        variant="outline"
                        className="border-destructive/40 text-destructive"
                      >
                        {kw}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="letter" className="space-y-4 pt-3">
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                onClick={runLetter}
                disabled={busy !== null || !jd.trim()}
              >
                <Sparkles className="size-4" />
                {busy === "letter" ? "Writing…" : "Draft cover letter"}
              </Button>
              {letter && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={async () => {
                    await navigator.clipboard.writeText(letter);
                    toast.success("Cover letter copied");
                  }}
                >
                  <ClipboardCopy className="size-4" />
                  Copy
                </Button>
              )}
            </div>
            {letter && (
              <Textarea
                value={letter}
                onChange={(e) => setLetter(e.target.value)}
                rows={14}
                aria-label="Generated cover letter"
              />
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
