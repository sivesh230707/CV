"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createResumeAction } from "@/actions/resumes";

export function NewResumeDialog() {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [title, setTitle] = React.useState("");
  const [pending, startTransition] = React.useTransition();

  function create() {
    startTransition(async () => {
      try {
        const resume = await createResumeAction(title);
        router.push(`/editor/${resume.id}`);
      } catch {
        toast.error("Couldn't create the résumé — try again.");
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button>
            <Plus className="size-4" />
            New résumé
          </Button>
        }
      />
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">
            Start a new sheet
          </DialogTitle>
          <DialogDescription>
            Name it after the role you&apos;re targeting — you can keep one
            résumé per application track.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-2">
          <Label htmlFor="resume-title">Title</Label>
          <Input
            id="resume-title"
            placeholder="e.g. Staff Engineer — fintech"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !pending) create();
            }}
            autoFocus
          />
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={create} disabled={pending}>
            {pending ? "Creating…" : "Create résumé"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
