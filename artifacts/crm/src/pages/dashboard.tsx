import { useGetDashboardStats, useGetDashboardRecentActivities, useGetDashboardUpcomingTasks } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import {
  Target, Building2, CheckSquare, DollarSign,
  TrendingUp, Clock, AlertCircle, ArrowRight
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from "recharts";

const PRIORITY_COLORS: Record<string, string> = {
  urgent: "bg-red-500/15 text-red-400 border-red-500/20",
  high: "bg-orange-500/15 text-orange-400 border-orange-500/20",
  medium: "bg-yellow-500/15 text-yellow-400 border-yellow-500/20",
  low: "bg-green-500/15 text-green-400 border-green-500/20",
};

const STATUS_COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))", "hsl(var(--chart-5))"];

function StatCard({ title, value, subtitle, icon: Icon, loading, color }: {
  title: string; value: string | number; subtitle: string; icon: React.ComponentType<{className?: string}>; loading?: boolean; color: string;
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <p className="text-sm text-muted-foreground font-medium">{title}</p>
            {loading ? <Skeleton className="h-8 w-20 mt-1" /> : <p className="text-2xl font-bold mt-0.5">{value}</p>}
            <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
          </div>
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color} flex-shrink-0`}>
            <Icon className="w-5 h-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: activity, isLoading: actLoading } = useGetDashboardRecentActivities();
  const { data: tasks, isLoading: tasksLoading } = useGetDashboardUpcomingTasks();

  const s = stats as Record<string, unknown> | undefined;
  const recentActivity = (activity as unknown[]) ?? [];
  const upcomingTasks = (tasks as unknown[]) ?? [];

  const leadsByStatus = s?.leadsByStatus as { status: string; count: number }[] ?? [];
  const revenueData = s?.revenueByMonth as { month: string; revenue: number }[] ?? [
    { month: "Jan", revenue: 12000 }, { month: "Feb", revenue: 18000 }, { month: "Mar", revenue: 15000 },
    { month: "Apr", revenue: 24000 }, { month: "May", revenue: 28000 }, { month: "Jun", revenue: 22000 },
  ];

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">{greeting}, {user?.name?.split(" ")[0]}!</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Here's what's happening in your workspace today.</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Leads" value={s?.totalLeads as number ?? 0} subtitle="All pipeline stages" icon={Target} loading={statsLoading} color="bg-violet-500/15 text-violet-500" />
        <StatCard title="Customers" value={s?.totalCustomers as number ?? 0} subtitle="Active accounts" icon={Building2} loading={statsLoading} color="bg-cyan-500/15 text-cyan-500" />
        <StatCard title="Open Tasks" value={s?.openTasks as number ?? 0} subtitle="Requires attention" icon={CheckSquare} loading={statsLoading} color="bg-orange-500/15 text-orange-500" />
        <StatCard title="Revenue" value={`$${((s?.totalRevenue as number ?? 0) / 1000).toFixed(0)}k`} subtitle="Total pipeline value" icon={DollarSign} loading={statsLoading} color="bg-green-500/15 text-green-500" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Revenue chart */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">Revenue Trend</CardTitle>
              <div className="flex items-center gap-1 text-xs text-emerald-500">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>+12.5%</span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pb-3">
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={revenueData} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} tickFormatter={v => `$${v / 1000}k`} />
                <Tooltip formatter={(val: number) => [`$${val.toLocaleString()}`, "Revenue"]} contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} labelStyle={{ color: "hsl(var(--foreground))" }} />
                <Area type="monotone" dataKey="revenue" stroke="hsl(var(--chart-1))" strokeWidth={2} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Leads by status */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Leads by Status</CardTitle>
          </CardHeader>
          <CardContent className="pb-3">
            {leadsByStatus.length > 0 ? (
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={leadsByStatus} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="count" nameKey="status">
                    {leadsByStatus.map((_: unknown, i: number) => <Cell key={i} fill={STATUS_COLORS[i % STATUS_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[180px] flex items-center justify-center">
                <p className="text-sm text-muted-foreground">No data available</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Upcoming tasks */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Clock className="w-4 h-4 text-muted-foreground" /> Upcoming Tasks
              </CardTitle>
              <Link href="/tasks" className="text-xs text-primary hover:underline flex items-center gap-1">View all <ArrowRight className="w-3 h-3" /></Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 pb-4">
            {tasksLoading ? (
              Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)
            ) : upcomingTasks.length === 0 ? (
              <div className="flex items-center justify-center py-8 text-sm text-muted-foreground">
                <CheckSquare className="w-4 h-4 mr-2" /> No upcoming tasks
              </div>
            ) : (
              upcomingTasks.slice(0, 5).map((task: unknown) => {
                const t = task as { id: number; title: string; priority: string; dueDate?: string; status: string };
                return (
                  <div key={t.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                    <AlertCircle className="w-4 h-4 mt-0.5 text-muted-foreground flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{t.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {t.dueDate ? new Date(t.dueDate).toLocaleDateString() : "No due date"}
                      </p>
                    </div>
                    <Badge className={`text-[10px] px-1.5 py-0.5 border ${PRIORITY_COLORS[t.priority] ?? ""}`} variant="outline">
                      {t.priority}
                    </Badge>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* Recent activity */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-muted-foreground" /> Recent Activity
              </CardTitle>
              <Link href="/activity" className="text-xs text-primary hover:underline flex items-center gap-1">View all <ArrowRight className="w-3 h-3" /></Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 pb-4">
            {actLoading ? (
              Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)
            ) : recentActivity.length === 0 ? (
              <div className="flex items-center justify-center py-8 text-sm text-muted-foreground">No recent activity</div>
            ) : (
              recentActivity.slice(0, 6).map((act: unknown, i: number) => {
                const a = act as { id?: number; description?: string; action?: string; entityType?: string; createdAt?: string; user?: { name?: string } };
                return (
                  <div key={a.id ?? i} className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-muted/30 transition-colors">
                    <div className="w-2 h-2 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm truncate">{a.description ?? `${a.action} ${a.entityType}`}</p>
                      {a.user?.name && <p className="text-xs text-muted-foreground mt-0.5">{a.user.name}</p>}
                    </div>
                    <span className="text-xs text-muted-foreground flex-shrink-0">
                      {a.createdAt ? new Date(a.createdAt).toLocaleDateString() : ""}
                    </span>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
