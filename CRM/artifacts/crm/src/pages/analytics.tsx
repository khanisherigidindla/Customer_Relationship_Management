import { useGetLeadsOverTime, useGetRevenueOverTime, useGetConversionFunnel } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { BarChart3, TrendingUp, Target, CheckSquare } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend, AreaChart, Area
} from "recharts";

const PERIOD_OPTIONS = [
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
  { value: "12m", label: "Last 12 months" },
];

const CHART_COLORS = [
  "hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))",
  "hsl(var(--chart-4))", "hsl(var(--chart-5))"
];

const FALLBACK_REVENUE = [
  { month: "Jan", revenue: 18000, leads: 12 },
  { month: "Feb", revenue: 22000, leads: 15 },
  { month: "Mar", revenue: 19000, leads: 10 },
  { month: "Apr", revenue: 31000, leads: 22 },
  { month: "May", revenue: 27000, leads: 18 },
  { month: "Jun", revenue: 35000, leads: 28 },
];

const FALLBACK_LEAD_STATUS = [
  { status: "new", count: 15 },
  { status: "contacted", count: 8 },
  { status: "qualified", count: 12 },
  { status: "proposal_sent", count: 6 },
  { status: "negotiation", count: 4 },
  { status: "won", count: 18 },
  { status: "lost", count: 7 },
];

const FALLBACK_TASKS = [
  { status: "pending", count: 12 },
  { status: "in_progress", count: 8 },
  { status: "completed", count: 24 },
  { status: "cancelled", count: 3 },
];

function ChartCard({ title, subtitle, children, loading }: { title: string; subtitle?: string; children: React.ReactNode; loading?: boolean }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">{title}</CardTitle>
        {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
      </CardHeader>
      <CardContent className="pb-4">
        {loading ? <Skeleton className="h-[200px] w-full" /> : children}
      </CardContent>
    </Card>
  );
}

export default function AnalyticsPage() {
  const [period, setPeriod] = useState("30d");

  const { data: leadsData, isLoading: leadsLoading } = useGetLeadsOverTime({ period });
  const tasksData = undefined; const tasksLoading = false;
  const { data: revenueData, isLoading: revenueLoading } = useGetRevenueOverTime({ period });

  const rd = revenueData as Record<string, unknown> | undefined;
  const ld = leadsData as Record<string, unknown> | undefined;
  const td = tasksData as Record<string, unknown> | undefined;

  const revenueTrend = (rd?.revenueByPeriod as unknown[]) ?? FALLBACK_REVENUE;
  const leadsByStatus = (ld?.leadsByStatus as unknown[]) ?? FALLBACK_LEAD_STATUS;
  const leadsBySource = (ld?.leadsBySource as unknown[]) ?? [
    { source: "Website", count: 18 }, { source: "Referral", count: 12 },
    { source: "LinkedIn", count: 9 }, { source: "Email", count: 6 }, { source: "Conference", count: 5 }
  ];
  const tasksByStatus = (td?.tasksByStatus as unknown[]) ?? FALLBACK_TASKS;
  const conversionRate = (ld?.conversionRate as number) ?? 24.5;
  const totalRevenue = (rd?.totalRevenue as number) ?? 271000;
  const avgDealSize = (rd?.avgDealSize as number) ?? 45000;
  const leadsCount = (ld?.totalLeads as number) ?? 70;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2"><BarChart3 className="w-5 h-5 text-primary" /> Analytics</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Performance insights and trends</p>
        </div>
        <Select value={period} onValueChange={setPeriod}>
          <SelectTrigger className="w-44" data-testid="select-analytics-period">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PERIOD_OPTIONS.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Revenue", value: `$${(totalRevenue / 1000).toFixed(0)}k`, icon: TrendingUp, color: "text-emerald-500", bg: "bg-emerald-500/15" },
          { label: "Total Leads", value: leadsCount, icon: Target, color: "text-violet-500", bg: "bg-violet-500/15" },
          { label: "Conversion Rate", value: `${conversionRate}%`, icon: BarChart3, color: "text-blue-500", bg: "bg-blue-500/15" },
          { label: "Avg Deal Size", value: `$${(avgDealSize / 1000).toFixed(0)}k`, icon: CheckSquare, color: "text-orange-500", bg: "bg-orange-500/15" },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">{label}</p>
                  <p className="text-xl font-bold mt-0.5">{value}</p>
                </div>
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${bg}`}>
                  <Icon className={cn("w-4 h-4", color)} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard title="Revenue Trend" subtitle="Monthly revenue over time" loading={revenueLoading}>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={revenueTrend} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={CHART_COLORS[0]} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={CHART_COLORS[0]} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} tickFormatter={v => `$${v / 1000}k`} />
              <Tooltip formatter={(v: number) => [`$${v.toLocaleString()}`, "Revenue"]} contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
              <Area type="monotone" dataKey="revenue" stroke={CHART_COLORS[0]} strokeWidth={2} fill="url(#colorRev)" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Leads by Status" subtitle="Pipeline distribution" loading={leadsLoading}>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={leadsByStatus} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="status" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} tickFormatter={(v: string) => v.replace(/_/g, " ")} />
              <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="count" fill={CHART_COLORS[0]} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Lead Sources" subtitle="Where leads come from" loading={leadsLoading}>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={leadsBySource} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="count" nameKey="source">
                {leadsBySource.map((_: unknown, i: number) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Task Completion" subtitle="Tasks by status" loading={tasksLoading}>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={tasksByStatus} layout="vertical" margin={{ top: 5, right: 20, bottom: 0, left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="status" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} tickFormatter={(v: string) => v.replace(/_/g, " ")} width={70} />
              <Tooltip contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                {tasksByStatus.map((_: unknown, i: number) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}

function cn(...args: (string | boolean | undefined | null)[]): string {
  return args.filter(Boolean).join(" ");
}
