import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="drafting-desk flex flex-1 flex-col items-center justify-center px-4 py-24 text-center">
      <p className="font-mono text-xs uppercase tracking-[0.24em] text-primary">
        404
      </p>
      <h1 className="font-display mt-3 text-4xl">This page isn&apos;t set.</h1>
      <p className="mt-3 max-w-sm text-sm text-muted-foreground">
        The page you&apos;re looking for doesn&apos;t exist — the portfolio link
        may have changed or the résumé was deleted.
      </p>
      <Button className="mt-8" render={<Link href="/" />}>
        Back to Get hired
      </Button>
    </main>
  );
}
