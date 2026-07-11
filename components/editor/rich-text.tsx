"use client";

import * as React from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold,
  Italic,
  List,
  ListOrdered,
  Sparkles,
  SpellCheck,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { aiGrammar, aiRewrite } from "@/actions/ai";
import { cn } from "@/lib/utils";

/**
 * Tiptap rich-text field with an AI proofing toolbar. "Rewrite" and "Fix
 * grammar" run on the whole field and replace its content.
 */
export function RichText({
  value,
  onChange,
  placeholder,
  className,
  ariaLabel,
}: {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  className?: string;
  ariaLabel?: string;
}) {
  const [aiBusy, setAiBusy] = React.useState<"rewrite" | "grammar" | null>(
    null
  );

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: false, codeBlock: false }),
      Placeholder.configure({ placeholder: placeholder ?? "" }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class:
          "prose-sm min-h-20 max-w-none px-3 py-2 focus:outline-none [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-1 [&_li]:my-0.5",
        ...(ariaLabel ? { "aria-label": ariaLabel } : {}),
      },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.isEmpty ? "" : editor.getHTML());
    },
  });

  // Keep the editor in sync when AI actions (or form resets) change the value.
  React.useEffect(() => {
    if (!editor) return;
    const current = editor.isEmpty ? "" : editor.getHTML();
    if (value !== current) {
      editor.commands.setContent(value || "", { emitUpdate: false });
    }
  }, [value, editor]);

  async function runAi(kind: "rewrite" | "grammar") {
    if (!editor || editor.isEmpty) {
      toast.info("Write something first, then let the AI work on it.");
      return;
    }
    setAiBusy(kind);
    const html = editor.getHTML();
    const result =
      kind === "rewrite" ? await aiRewrite(html) : await aiGrammar(html);
    setAiBusy(null);
    if (result.ok) {
      onChange(result.content);
      toast.success(kind === "rewrite" ? "Rewritten" : "Grammar checked");
    } else {
      toast.error(result.error);
    }
  }

  return (
    <div
      className={cn(
        "rounded-md border border-input bg-transparent text-sm shadow-xs transition-[color,box-shadow] focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50",
        className
      )}
    >
      <div className="flex items-center gap-0.5 border-b border-dashed border-[var(--guide)] px-1.5 py-1">
        <ToolbarButton
          label="Bold"
          active={editor?.isActive("bold")}
          onClick={() => editor?.chain().focus().toggleBold().run()}
        >
          <Bold className="size-3.5" />
        </ToolbarButton>
        <ToolbarButton
          label="Italic"
          active={editor?.isActive("italic")}
          onClick={() => editor?.chain().focus().toggleItalic().run()}
        >
          <Italic className="size-3.5" />
        </ToolbarButton>
        <ToolbarButton
          label="Bullet list"
          active={editor?.isActive("bulletList")}
          onClick={() => editor?.chain().focus().toggleBulletList().run()}
        >
          <List className="size-3.5" />
        </ToolbarButton>
        <ToolbarButton
          label="Numbered list"
          active={editor?.isActive("orderedList")}
          onClick={() => editor?.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered className="size-3.5" />
        </ToolbarButton>
        <div className="mx-1 h-4 w-px bg-border" />
        <ToolbarButton
          label="Rewrite with AI"
          accent
          disabled={aiBusy !== null}
          onClick={() => runAi("rewrite")}
        >
          <Sparkles
            className={cn("size-3.5", aiBusy === "rewrite" && "animate-pulse")}
          />
        </ToolbarButton>
        <ToolbarButton
          label="Fix grammar"
          accent
          disabled={aiBusy !== null}
          onClick={() => runAi("grammar")}
        >
          <SpellCheck
            className={cn("size-3.5", aiBusy === "grammar" && "animate-pulse")}
          />
        </ToolbarButton>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}

function ToolbarButton({
  label,
  active,
  accent,
  disabled,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  accent?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={disabled}
            aria-label={label}
            onClick={onClick}
            className={cn(
              "size-7",
              active && "bg-accent text-accent-foreground",
              accent && "text-[var(--guide-strong)]"
            )}
          >
            {children}
          </Button>
        }
      />
      <TooltipContent side="top">{label}</TooltipContent>
    </Tooltip>
  );
}
