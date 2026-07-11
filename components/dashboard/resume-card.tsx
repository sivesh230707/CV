"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  Copy,
  ExternalLink,
  Eye,
  Link2,
  MoreVertical,
  QrCode,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { deleteResumeAction, duplicateResumeAction } from "@/actions/resumes";
import { formatIsoDate } from "@/utils/dates";
import type { Resume } from "@/types/resume";

type Stats = { views: number; qrScans: number };

export function ResumeCard({
  resume,
  stats,
  portfolioUrl,
  index = 0,
}: {
  resume: Resume;
  stats: Stats;
  portfolioUrl: string;
  index?: number;
}) {
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();

  // Format from the ISO string directly — locale/timezone-independent, so
  // server and client render identical markup (no hydration mismatch).
  const updated = formatIsoDate(resume.updatedAt);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: Math.min(index, 8) * 0.06 }}
      className="group relative"
    >
      <Link
        href={`/editor/${resume.id}`}
        className="block focus-visible:outline-2 focus-visible:outline-ring"
      >
        {/* Sheet thumbnail */}
        <div className="paper-sheet relative aspect-[8.5/11] rounded-sm p-5 transition-transform duration-200 group-hover:-translate-y-1 group-hover:rotate-[-0.5deg]">
          <p className="truncate text-[11px] font-semibold text-[#232a30]">
            {resume.data.basics.fullName || "Untitled"}
          </p>
          <p className="mt-0.5 truncate text-[9px] text-[#232a30]/60">
            {resume.data.basics.headline || "—"}
          </p>
          <div className="mt-3 space-y-1.5">
            {[85, 70, 78, 0, 60, 82, 74].map((w, i) =>
              w === 0 ? (
                <div key={i} className="h-1.5" />
              ) : (
                <div
                  key={i}
                  className="h-1 rounded-full bg-[#232a30]/15"
                  style={{ width: `${w}%` }}
                />
              )
            )}
          </div>
        </div>
      </Link>

      <div className="mt-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <Link
            href={`/editor/${resume.id}`}
            className="block truncate font-medium hover:text-primary"
          >
            {resume.title}
          </Link>
          <p className="mt-0.5 flex items-center gap-3 font-mono text-[11px] text-muted-foreground">
            <span>{updated}</span>
            <span className="inline-flex items-center gap-1">
              <Eye className="size-3" /> {stats.views}
            </span>
            <span className="inline-flex items-center gap-1">
              <QrCode className="size-3" /> {stats.qrScans}
            </span>
          </p>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                className="shrink-0"
                aria-label={`Actions for ${resume.title}`}
              >
                <MoreVertical className="size-4" />
              </Button>
            }
          />
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              render={<a href={portfolioUrl} target="_blank" rel="noreferrer" />}
            >
              <ExternalLink className="size-4" />
              Open portfolio
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={async () => {
                await navigator.clipboard.writeText(portfolioUrl);
                toast.success("Portfolio link copied");
              }}
            >
              <Link2 className="size-4" />
              Copy portfolio link
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  const copy = await duplicateResumeAction(resume.id);
                  if (copy) toast.success("Résumé duplicated");
                  router.refresh();
                })
              }
            >
              <Copy className="size-4" />
              Duplicate
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  await deleteResumeAction(resume.id);
                  toast.success("Résumé deleted");
                  router.refresh();
                })
              }
            >
              <Trash2 className="size-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </motion.div>
  );
}
