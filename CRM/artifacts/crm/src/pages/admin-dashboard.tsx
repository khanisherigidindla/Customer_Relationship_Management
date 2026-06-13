import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useLocation } from "wouter";
import AdminLayout from "@/layouts/admin-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Users,
  UserCheck,
  UserX,
  Target,
  Building2,
  CheckSquare,
  AlertCircle,
} from "lucide-react";

interface DashboardStats {
  stats: {
    totalUsers: number;
    activeUsers: number;
    inactiveUsers: number;
    totalLeads: number;
    totalCustomers: number;
    totalTasks: number;
    completedTasks: number;
    pendingTasks: number;
  };
  roles: {
    admin: number;
    manager: number;
    executive: number;
  };
  leadsByStatus: Array<{ _id: string; count: number }>;
  tasksByStatus: Array<{ _id: string; count: number }>;
  recentActivities: Array<any>;
}

export default function AdminDashboardPage() {
  const { isAdmin } = useAuth();
  const [, setLocation] = useLocation();
  const [data, setData] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAdmin) {
      setLocation("/login");
      return;
    }

    const fetchDashboard = async () => {
      try {
        const token = localStorage.getItem("nexus_access_token");
        const response = await fetch("http://localhost:3000/api/admin/dashboard", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Failed to fetch dashboard");
        }

        const result = await response.json();
        setData(result);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [isAdmin, setLocation]);

  if (!isAdmin) {
    return null;
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            Dashboard
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Overview of your CRM system
          </p>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <Card key={i}>
                <CardHeader className="pb-3">
                  <Skeleton className="h-4 w-24" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-8 w-16 mb-2" />
                  <Skeleton className="h-3 w-32" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : data ? (
          <>
            {/* Stats Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {/* Users Card */}
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Users className="w-4 h-4 text-blue-600" />
                    Total Users
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-slate-900 dark:text-white">
                    {data.stats.totalUsers}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    {data.stats.activeUsers} active users
                  </p>
                </CardContent>
              </Card>

              {/* Active Users Card */}
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-green-600" />
                    Active Users
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-slate-900 dark:text-white">
                    {data.stats.activeUsers}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    {Math.round(
                      (data.stats.activeUsers / data.stats.totalUsers) * 100
                    )}% of total
                  </p>
                </CardContent>
              </Card>

              {/* Leads Card */}
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Target className="w-4 h-4 text-purple-600" />
                    Total Leads
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-slate-900 dark:text-white">
                    {data.stats.totalLeads}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    Active leads
                  </p>
                </CardContent>
              </Card>

              {/* Customers Card */}
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-orange-600" />
                    Total Customers
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-slate-900 dark:text-white">
                    {data.stats.totalCustomers}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    Registered customers
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Tasks Overview */}
            <div className="grid gap-4 md:grid-cols-2">
              {/* Tasks Stats */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckSquare className="w-5 h-5 text-blue-600" />
                    Tasks Overview
                  </CardTitle>
                  <CardDescription>Task completion status</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Total Tasks</span>
                      <span className="text-2xl font-bold text-slate-900 dark:text-white">
                        {data.stats.totalTasks}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Completed</span>
                      <span className="text-2xl font-bold text-green-600">
                        {data.stats.completedTasks}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Pending</span>
                      <span className="text-2xl font-bold text-amber-600">
                        {data.stats.pendingTasks}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Role Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle>User Roles</CardTitle>
                  <CardDescription>Distribution of user roles</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Administrators</span>
                      <span className="text-xl font-bold text-blue-600">
                        {data.roles.admin}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Managers</span>
                      <span className="text-xl font-bold text-green-600">
                        {data.roles.manager}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Sales Executives</span>
                      <span className="text-xl font-bold text-purple-600">
                        {data.roles.executive}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activities */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Activities</CardTitle>
                <CardDescription>Latest system activities</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {data.recentActivities.length > 0 ? (
                    data.recentActivities.map((activity: any, idx: number) => (
                      <div
                        key={idx}
                        className="flex items-start gap-3 pb-3 border-b last:border-b-0"
                      >
                        <div className="mt-1">
                          <AlertCircle className="w-4 h-4 text-slate-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-900 dark:text-white">
                            {activity.description}
                          </p>
                          <p className="text-xs text-slate-600 dark:text-slate-400">
                            {activity.userId?.name || "System"} •{" "}
                            {new Date(activity.createdAt).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-slate-600 dark:text-slate-400 text-center py-4">
                      No activities yet
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </>
        ) : null}
      </div>
    </AdminLayout>
  );
}
