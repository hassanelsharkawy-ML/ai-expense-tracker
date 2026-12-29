import {
  LogOut,
  Moon,
  SquarePen,
  Sun,
  UserRound,
  Wallet,
  LayoutDashboard,
} from "lucide-react";

import { Button } from "@/components/ui/button";

interface ChatHeaderProps {
  isDark: boolean;
  username: string;
  onToggleTheme: () => void;
  onNewChat: () => void;
  onLogout: () => void;
  onDashboard: () => void;
}

export function ChatHeader({
  isDark,
  username,
  onToggleTheme,
  onNewChat,
  onLogout,
  onDashboard,
}: ChatHeaderProps) {
  return (
    <header className="shrink-0 border-b border-border/60">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="bg-primary-gradient flex size-10 shrink-0 items-center justify-center rounded-2xl text-primary-foreground shadow-glow">
            <Wallet className="size-5" aria-hidden="true" />
          </div>

          <div className="min-w-0">
            <h1 className="truncate text-lg leading-tight font-bold text-foreground">
              مساعد المصاريف
            </h1>

            <p className="hidden truncate text-sm text-muted-foreground md:block">
              سجل مصاريفك بالعربي أو الإنجليزي
            </p>

            <p className="flex min-w-0 items-center gap-1 text-xs text-muted-foreground md:hidden">
              <UserRound className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate" dir="auto">
                {username}
              </span>
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <span
            data-testid="header-username"
            title={username}
            className="hidden max-w-32 items-center gap-1.5 rounded-full border border-glass-border bg-card/70 px-3 py-1.5 text-sm font-medium text-foreground md:inline-flex"
          >
            <UserRound className="size-4 shrink-0 text-primary" aria-hidden="true" />
            <span className="truncate" dir="auto">
              {username}
            </span>
          </span>

          <Button
            variant="outline"
            size="sm"
            onClick={onNewChat}
            aria-label="محادثة جديدة"
            className="rounded-full border-glass-border bg-card/70 transition-all hover:-translate-y-0.5 hover:shadow-bubble"
          >
            <SquarePen className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">محادثة جديدة</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={onDashboard}
            aria-label="Dashboard"
            className="rounded-full border-glass-border bg-card/70 transition-all hover:-translate-y-0.5 hover:shadow-bubble"
          >
            <LayoutDashboard className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">Dashboard</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={onLogout}
            aria-label="تسجيل الخروج"
            className="rounded-full border-glass-border bg-card/70 transition-all hover:-translate-y-0.5 hover:border-destructive/40 hover:text-destructive hover:shadow-bubble"
          >
            <LogOut className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">تسجيل الخروج</span>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleTheme}
            aria-label={isDark ? "الوضع الفاتح" : "الوضع الداكن"}
            aria-pressed={isDark}
            className="rounded-full transition-transform hover:rotate-12"
          >
            {isDark ? (
              <Sun className="size-5" aria-hidden="true" />
            ) : (
              <Moon className="size-5" aria-hidden="true" />
            )}
          </Button>
        </div>
      </div>
    </header>
  );
}