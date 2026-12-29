import { CircleAlert, Eye, EyeOff, LoaderCircle, Moon, Sun, Wallet } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/hooks/useTheme";
import { registerUser } from "@/lib/api";
import {
  authErrorMessage,
  credentialsSchema,
  PASSWORD_MAX,
  USERNAME_MAX,
} from "@/lib/auth-form";

type Mode = "login" | "register";

const MODES: { value: Mode; label: string; submit: string; pending: string }[] = [
  { value: "login", label: "تسجيل الدخول", submit: "دخول", pending: "جارٍ الدخول…" },
  {
    value: "register",
    label: "إنشاء حساب",
    submit: "إنشاء الحساب",
    pending: "جارٍ إنشاء الحساب…",
  },
];

interface FieldErrors {
  username?: string;
  password?: string;
}

const FIELD_CLASS =
  "h-12 rounded-2xl border-glass-border bg-card/80 px-4 text-base shadow-bubble transition-shadow focus-visible:shadow-glow md:text-base";

export function AuthPage() {
  const { login } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const [mode, setMode] = useState<Mode>("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleModeChange = (value: string) => {
    if (isSubmitting) return;
    setMode(value === "register" ? "register" : "login");
    setFieldErrors({});
    setFormError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const parsed = credentialsSchema.safeParse({ username, password });
    if (!parsed.success) {
      const errors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (field === "username" && !errors.username) errors.username = issue.message;
        if (field === "password" && !errors.password) errors.password = issue.message;
      }
      setFieldErrors(errors);
      setFormError(null);
      return;
    }

    setFieldErrors({});
    setFormError(null);
    setIsSubmitting(true);
    try {
      if (mode === "register") await registerUser(parsed.data);
      await login(parsed.data.username, parsed.data.password);
    } catch (error) {
      setFormError(authErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const current = MODES.find((item) => item.value === mode) ?? MODES[0];

  const form = (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="auth-username">اسم المستخدم</Label>
        <Input
          id="auth-username"
          name="username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          disabled={isSubmitting}
          dir={username ? "auto" : "rtl"}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={USERNAME_MAX}
          aria-invalid={fieldErrors.username ? true : undefined}
          aria-describedby={fieldErrors.username ? "auth-username-error" : undefined}
          className={FIELD_CLASS}
        />
        {fieldErrors.username && (
          <p id="auth-username-error" className="text-sm text-destructive">
            {fieldErrors.username}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="auth-password">كلمة المرور</Label>
        <div className="relative">
          <Input
            id="auth-password"
            name="password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={isSubmitting}
            dir={password ? "ltr" : "rtl"}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            maxLength={PASSWORD_MAX}
            aria-invalid={fieldErrors.password ? true : undefined}
            aria-describedby={fieldErrors.password ? "auth-password-error" : undefined}
            className={`${FIELD_CLASS} pl-12`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
            aria-pressed={showPassword}
            className="absolute top-1/2 left-1.5 flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-chip hover:text-primary focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden"
          >
            {showPassword ? (
              <EyeOff className="size-4.5" aria-hidden="true" />
            ) : (
              <Eye className="size-4.5" aria-hidden="true" />
            )}
          </button>
        </div>
        {fieldErrors.password && (
          <p id="auth-password-error" className="text-sm text-destructive">
            {fieldErrors.password}
          </p>
        )}
      </div>

      <Button
        type="submit"
        disabled={isSubmitting}
        aria-busy={isSubmitting}
        className="bg-primary-gradient mt-1 h-12 rounded-2xl text-base font-bold shadow-glow transition-transform hover:scale-[1.01] active:scale-[0.99] disabled:shadow-none"
      >
        {isSubmitting && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
        {isSubmitting ? current?.pending : current?.submit}
      </Button>

      {formError && (
        <div
          role="alert"
          data-testid="auth-error"
          className="animate-bubble-in flex items-start gap-2 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm leading-6 text-destructive"
        >
          <CircleAlert className="mt-1 size-4 shrink-0" aria-hidden="true" />
          <span dir="auto">{formError}</span>
        </div>
      )}
    </form>
  );

  return (
    <div className="bg-page-gradient relative min-h-dvh overflow-clip text-foreground">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -right-24 size-96 rounded-full bg-blob-1 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -left-24 size-[28rem] rounded-full bg-blob-2 blur-3xl"
      />

      <main className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-4 py-8">
        <div className="animate-fade-up rounded-3xl border border-glass-border bg-glass p-5 shadow-glass backdrop-blur-xl sm:p-7">
          <div className="mb-6 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="bg-primary-gradient flex size-12 shrink-0 items-center justify-center rounded-2xl text-primary-foreground shadow-glow">
                <Wallet className="size-6" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h1 className="truncate text-xl leading-tight font-extrabold text-foreground">
                  مساعد المصاريف
                </h1>
                <p className="truncate text-sm text-muted-foreground">
                  سجّل دخولك عشان تتابع مصاريفك
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label={isDark ? "الوضع الفاتح" : "الوضع الداكن"}
              aria-pressed={isDark}
              className="shrink-0 rounded-full transition-transform hover:rotate-12"
            >
              {isDark ? (
                <Sun className="size-5" aria-hidden="true" />
              ) : (
                <Moon className="size-5" aria-hidden="true" />
              )}
            </Button>
          </div>

          <Tabs value={mode} onValueChange={handleModeChange} dir="rtl">
            <TabsList className="grid h-12 w-full grid-cols-2 rounded-2xl border border-glass-border bg-card/60 p-1">
              {MODES.map((item) => (
                <TabsTrigger
                  key={item.value}
                  value={item.value}
                  disabled={isSubmitting}
                  className="data-[state=active]:bg-primary-gradient h-full rounded-xl text-sm font-semibold data-[state=active]:text-primary-foreground data-[state=active]:shadow-glow"
                >
                  {item.label}
                </TabsTrigger>
              ))}
            </TabsList>
            {MODES.map((item) => (
              <TabsContent key={item.value} value={item.value} className="mt-5">
                {mode === item.value && form}
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </main>
    </div>
  );
}
