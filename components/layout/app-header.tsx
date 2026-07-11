import Link from "next/link";
import { LogOut } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getUser, logoutUrl } from "@/lib/auth";

export async function AppHeader() {
  const user = await getUser();
  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4">
        <Logo href="/dashboard" />
        <div className="flex items-center gap-2">
          {user?.isDevSession && (
            <Badge variant="outline" className="font-mono text-[10px]">
              dev session
            </Badge>
          )}
          <ThemeToggle />
          {user && (
            <div className="flex items-center gap-2 pl-2">
              <span className="hidden text-sm text-muted-foreground sm:inline">
                {user.name}
              </span>
              {!user.isDevSession && (
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Sign out"
                  render={<Link href={logoutUrl()} />}
                >
                  <LogOut className="size-4" />
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
