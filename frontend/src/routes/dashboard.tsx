import { useEffect, useState } from "react";
import {
  createFileRoute,
  redirect,
  useNavigate,
} from "@tanstack/react-router";

import {
  Wallet,
  Receipt,
  TrendingUp,
  Tags,
  ArrowLeft,
  Loader2,
  LayoutDashboard,
} from "lucide-react";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  getDashboardStats,
  type DashboardStats,
} from "@/lib/api";

import { getAuthSession } from "@/lib/auth-storage";
import { useTheme } from "@/hooks/useTheme";

export const Route = createFileRoute("/dashboard")({
  ssr: false,
  beforeLoad: () => {
    if (!getAuthSession()) {
      throw redirect({ to: "/auth" });
    }
  },
  component: DashboardPage,
});

const COLORS = [
  "#6366f1",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#06b6d4",
  "#ec4899",
];

const TOOLTIP_STYLE = {
  direction: "rtl" as const,
  textAlign: "right" as const,
  borderRadius: "12px",
  border: "1px solid #6366f1",
  backgroundColor: "#17172f",
  color: "#ffffff",
  padding: "12px 16px",
  boxShadow: "0 8px 25px rgba(0,0,0,0.4)",
};

const TOOLTIP_LABEL_STYLE = {
  color: "#c4b5fd",
  fontWeight: 700,
  marginBottom: "8px",
};

const TOOLTIP_ITEM_STYLE = {
  color: "#ffffff",
  fontWeight: 600,
};

const CATEGORY_NAMES: Record<string, string> = {
  Food: "طعام",
  Transport: "مواصلات",
  Shopping: "تسوق",
  Entertainment: "ترفيه",
  Health: "صحة",
  Education: "تعليم",
  Bills: "فواتير",
  Rent: "إيجار",
  Groceries: "مشتريات منزلية",
  Travel: "سفر",
  Other: "أخرى",
  OtherExpenses: "مصروفات أخرى",
};

function translateCategory(name: string) {
  return CATEGORY_NAMES[name] ?? name;
}

const formatNumber = (value: number) =>
  new Intl.NumberFormat("ar-EG", {
    maximumFractionDigits: 2,
  }).format(value);

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("ar-EG", {
    style: "currency",
    currency: "EGP",
    maximumFractionDigits: 2,
  }).format(value);

function formatMonth(month: string) {
  const [year, monthNumber] = month.split("-").map(Number);

  if (
    !year ||
    !monthNumber ||
    monthNumber < 1 ||
    monthNumber > 12
  ) {
    return month;
  }

  const date = new Date(year, monthNumber - 1, 1);

  return new Intl.DateTimeFormat("ar-EG", {
    month: "long",
    year: "numeric",
  }).format(date);
}

function DashboardPage() {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        const session = getAuthSession();

        if (!session) {
          throw new Error("انتهت جلسة تسجيل الدخول");
        }

        const data = await getDashboardStats(session.token);

        if (active) {
          setStats(data);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "حدث خطأ أثناء تحميل البيانات",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, []);

  const categoryData = stats
    ? Object.entries(stats.category_breakdown).map(
        ([name, value]) => ({
          name: translateCategory(name),
          value,
        }),
      )
    : [];

  const monthlyData = stats
    ? Object.entries(stats.monthly_breakdown).map(
        ([month, amount]) => ({
          month: formatMonth(month),
          amount,
        }),
      )
    : [];

  return (
    <div
      dir="rtl"
      lang="ar"
      className="min-h-dvh bg-page-gradient p-4 text-foreground sm:p-6"
    >
      <div className="mx-auto max-w-7xl space-y-7">

        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-primary-gradient flex size-12 items-center justify-center rounded-2xl text-primary-foreground shadow-glow">
              <LayoutDashboard className="size-6" />
            </div>

            <div>
              <h1 className="text-2xl font-bold">
                لوحة التحكم
              </h1>

              <p className="text-sm text-muted-foreground">
                نظرة شاملة على مصروفاتك وإحصائياتك
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={toggleTheme}
              className="rounded-full"
            >
              {isDark ? "الوضع الفاتح ☀️" : "الوضع الداكن 🌙"}
            </Button>

            <Button
              onClick={() => navigate({ to: "/" })}
              className="gap-2 rounded-full"
            >
              <ArrowLeft className="size-4" />
              العودة للمحادثة
            </Button>
          </div>
        </header>

        {loading && (
          <div className="flex min-h-64 items-center justify-center gap-3">
            <Loader2 className="size-7 animate-spin text-primary" />
            <span>جاري تحميل بياناتك...</span>
          </div>
        )}

        {!loading && error && (
          <Card className="border-destructive/30">
            <CardContent className="p-8 text-center">
              <p className="text-destructive">
                {error}
              </p>

              <Button
                className="mt-5"
                onClick={() => window.location.reload()}
              >
                إعادة المحاولة
              </Button>
            </CardContent>
          </Card>
        )}

        {!loading && stats && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                title="إجمالي المصروفات"
                value={formatCurrency(stats.total_expenses)}
                icon={<Wallet className="size-5" />}
                description="إجمالي ما أنفقته"
              />

              <StatCard
                title="عدد المعاملات"
                value={formatNumber(stats.total_transactions)}
                icon={<Receipt className="size-5" />}
                description="عدد المصروفات المسجلة"
              />

              <StatCard
                title="متوسط المصروفات"
                value={formatCurrency(stats.average_expense)}
                icon={<TrendingUp className="size-5" />}
                description="متوسط قيمة المصروف"
              />

              <StatCard
                title="أكثر فئة إنفاقًا"
                value={
                  stats.top_category
                    ? translateCategory(stats.top_category)
                    : "لا توجد بيانات"
                }
                icon={<Tags className="size-5" />}
                description="الفئة الأعلى في الإنفاق"
              />
            </div>

            <div className="grid gap-6 lg:grid-cols-2">

              <Card className="bg-glass border-glass-border overflow-hidden transition-all hover:shadow-glass">
                <CardHeader>
                  <CardTitle className="text-lg">
                    المصروفات حسب الفئة
                  </CardTitle>

                  <p className="text-sm text-muted-foreground">
                    توزيع إنفاقك على مختلف الفئات
                  </p>
                </CardHeader>

                <CardContent>
                  {categoryData.length > 0 ? (
                    <div className="h-[340px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={categoryData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="45%"
                            outerRadius={110}
                            innerRadius={55}
                            paddingAngle={3}
                            stroke="none"
                          >
                            {categoryData.map((_, index) => (
                              <Cell
                                key={index}
                                fill={COLORS[index % COLORS.length]}
                              />
                            ))}
                          </Pie>

                          <Tooltip
                            formatter={(value) => [
                              formatCurrency(Number(value)),
                              "إجمالي الإنفاق",
                            ]}
                            contentStyle={TOOLTIP_STYLE}
                            labelStyle={TOOLTIP_LABEL_STYLE}
                            itemStyle={TOOLTIP_ITEM_STYLE}
                          />

                          <Legend
                            formatter={(value) => (
                              <span className="text-foreground">
                                {value}
                              </span>
                            )}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <EmptyChart />
                  )}
                </CardContent>
              </Card>

              <Card className="bg-glass border-glass-border overflow-hidden transition-all hover:shadow-glass">
                <CardHeader>
                  <CardTitle className="text-lg">
                    المصروفات الشهرية
                  </CardTitle>

                  <p className="text-sm text-muted-foreground">
                    متابعة إنفاقك خلال آخر 6 شهور
                  </p>
                </CardHeader>

                <CardContent>
                  {monthlyData.length > 0 ? (
                    <div className="h-[340px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={monthlyData}
                          margin={{
                            top: 15,
                            right: 10,
                            left: 10,
                            bottom: 15,
                          }}
                        >
                          <CartesianGrid
                            strokeDasharray="4 4"
                            opacity={0.15}
                            vertical={false}
                          />

                          <XAxis
                            dataKey="month"
                            tick={{
                              fontSize: 11,
                              fill: "currentColor",
                            }}
                            tickLine={false}
                            axisLine={false}
                            interval={0}
                          />

                          <YAxis
                            orientation="right"
                            tickFormatter={(value) =>
                              formatNumber(Number(value))
                            }
                            tick={{
                              fontSize: 11,
                              fill: "currentColor",
                            }}
                            tickLine={false}
                            axisLine={false}
                            width={55}
                          />

                          <Tooltip
                            formatter={(value) => [
                              formatCurrency(Number(value)),
                              "إجمالي المصروفات",
                            ]}
                            labelFormatter={(label) =>
                              `الشهر: ${label}`
                            }
                            contentStyle={TOOLTIP_STYLE}
                            labelStyle={TOOLTIP_LABEL_STYLE}
                            itemStyle={TOOLTIP_ITEM_STYLE}
                          />

                          <Bar
                            dataKey="amount"
                            name="المصروفات"
                            fill="#6366f1"
                            radius={[8, 8, 0, 0]}
                            maxBarSize={55}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <EmptyChart />
                  )}
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  description,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  description: string;
}) {
  return (
    <Card className="bg-glass border-glass-border transition-all duration-300 hover:-translate-y-1 hover:shadow-glass">
      <CardContent className="flex items-center justify-between gap-3 p-5">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">
            {title}
          </p>

          <p className="mt-2 break-words text-xl font-bold">
            {value}
          </p>

          <p className="mt-2 text-xs text-muted-foreground">
            {description}
          </p>
        </div>

        <div className="shrink-0 rounded-xl bg-primary/10 p-3 text-primary">
          {icon}
        </div>
      </CardContent>
    </Card>
  );
}

function EmptyChart() {
  return (
    <div className="flex h-[340px] flex-col items-center justify-center gap-3 text-muted-foreground">
      <Receipt className="size-10 opacity-40" />

      <p>
        لا توجد مصروفات مسجلة حتى الآن
      </p>
    </div>
  );
}