import { Bus, Calculator, ReceiptText, Sparkles, Utensils, Wallet, type LucideIcon } from "lucide-react";

import { QUICK_ACTIONS } from "@/hooks/useChat";

// One icon per example prompt, in the same order as QUICK_ACTIONS.
const PROMPT_ICONS: LucideIcon[] = [ReceiptText, Calculator, Bus, Utensils];

interface EmptyStateProps {
  disabled: boolean;
  onSelect: (text: string) => void;
}

export function EmptyState({ disabled, onSelect }: EmptyStateProps) {
  return (
    <section
      data-testid="empty-state"
      className="flex flex-1 flex-col items-center justify-center gap-6 py-4 text-center"
    >
      <div className="animate-fade-up flex flex-col items-center gap-3">
        <div className="animate-float relative">
          <div className="bg-primary-gradient flex size-16 items-center justify-center rounded-3xl text-primary-foreground shadow-glow">
            <Wallet className="size-8" aria-hidden="true" />
          </div>
          <div className="absolute -top-2 -left-2 flex size-7 items-center justify-center rounded-full border border-glass-border bg-card text-primary shadow-bubble">
            <Sparkles className="size-4" aria-hidden="true" />
          </div>
        </div>
        <h2 className="text-2xl font-extrabold text-foreground sm:text-3xl">أهلاً بيك 👋</h2>
        <p className="max-w-sm text-sm leading-7 text-muted-foreground sm:text-base">
          أنا مساعد المصاريف. اكتبلي مصاريفك بالعربي أو الإنجليزي وأنا هسجّلها وأرتّبها لك، أو
          ابدأ بواحد من الأمثلة دي.
        </p>
      </div>

      <div className="grid w-full max-w-lg grid-cols-2 gap-3" role="group" aria-label="أمثلة سريعة">
        {QUICK_ACTIONS.map((action, index) => {
          const Icon = PROMPT_ICONS[index] ?? ReceiptText;
          return (
            <button
              key={action}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(action)}
              style={{ animationDelay: `${120 + index * 70}ms` }}
              className="group animate-fade-up flex min-w-0 flex-col items-start gap-3 rounded-2xl border border-glass-border bg-card/70 p-4 text-start shadow-bubble transition-all duration-200 hover:-translate-y-1 hover:border-primary/40 hover:bg-card hover:shadow-glass focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden active:translate-y-0 disabled:pointer-events-none disabled:opacity-50"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-chip text-chip-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <Icon className="size-4.5" aria-hidden="true" />
              </span>
              <span className="text-sm leading-6 font-semibold text-foreground">{action}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
