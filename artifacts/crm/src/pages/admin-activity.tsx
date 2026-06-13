import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useLocation } from "wouter";
import AdminLayout from "@/layouts/admin-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Search,
  AlertCircle,
  Activity,
  LogIn,
  LogOut,
  UserPlus,
  Trash2,
  Bell,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface ActivityLog {
  _id: string;
  userId?: { _id: string; name: string; email: string };
  action: string;
  entityType: string;
  entityId?: string;
  description: string;
  details?: any;
  createdAt: string;
}

interface ActivityLogsResponse {
  logs: ActivityLog[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

const ACTION_ICONS: Record<string, React.ReactNode> = {
  login: <LogIn className="w-4 h-4 text-blue-600" />,
  logout: <LogOut className="w-4 h-4 text-slate-600" />,
  admin_login: <LogIn className="w-4 h-4 text-green-600" />,
  register: <UserPlus className="w-4 h-4 text-purple-600" />,
  user_deactivated: <Trash2 className="w-4 h-4 text-red-600" />,
  user_reactivated: <UserPlus className="w-4 h-4 text-green-600" />,
  broadcast_notification: <Bell className="w-4 h-4 text-yellow-600" />,
};

const ACTION_COLORS: Record<string, string> = {
  login: "bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-900 dark:text-blue-200 dark:border-blue-800",
  logout: "bg-slate-50 text-slate-800 border-slate-200 dark:bg-slate-900 dark:text-slate-200 dark:border-slate-800",
  admin_login: "bg-green-50 text-green-800 border-green-200 dark:bg-green-900 dark:text-green-200 dark:border-green-800",
  register: "bg-purple-50 text-purple-800 border-purple-200 dark:bg-purple-900 dark:text-purple-200 dark:border-purple-800",
  user_deactivated: "bg-red-50 text-red-800 border-red-200 dark:bg-red-900 dark:text-red-200 dark:border-red-800",
  user_reactivated: "bg-green-50 text-green-800 border-green-200 dark:bg-green-900 dark:text-green-200 dark:border-green-800",
  broadcast_notification: "bg-yellow-50 text-yellow-800 border-yellow-200 dark:bg-yellow-900 dark:text-yellow-200 dark:border-yellow-800",
};

export default function AdminActivityPage() {
  const { isAdmin } = useAuth();
  const [, setLocation] = useLocation();
  const [data, setData] = useState<ActivityLogsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!isAdmin) {
      setLocation("/login");
      return;
    }

    const fetchActivityLogs = async () => {
      try {
        const token = localStorage.getItem("nexus_access_token");
        const params = new URLSearchParams({
          page: page.toString(),
          limit: "20",
          ...(actionFilter !== "all" && { action: actionFilter }),
        });

        const response = await fetch(
          `http://localhost:3000/api/admin/activity-logs?${params}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch activity logs");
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

    const debounceTimer = setTimeout(() => {
      setPage(1);
      fetchActivityLogs();
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [isAdmin, setLocation, actionFilter, page]);

  if (!isAdmin) {
    return null;
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            Activity Logs
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Monitor all system activities and user actions
          </p>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Filters */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:gap-4">
          <Select value={actionFilter} onValueChange={setActionFilter}>
            <SelectTrigger className="w-full md:w-56">
              <SelectValue placeholder="Filter by action" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Activities</SelectItem>
              <SelectItem value="login">Login</SelectItem>
              <SelectItem value="logout">Logout</SelectItem>
              <SelectItem value="admin_login">Admin Login</SelectItem>
              <SelectItem value="register">Registration</SelectItem>
              <SelectItem value="user_deactivated">User Deactivated</SelectItem>
              <SelectItem value="user_reactivated">User Reactivated</SelectItem>
              <SelectItem value="broadcast_notification">Broadcast Notification</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Activity Logs Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-600" />
              System Activities
            </CardTitle>
            <CardDescription>
              Total activities: {data?.pagination.total || 0}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Time</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Entity Type</TableHead>
                    <TableHead>Description</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    [...Array(10)].map((_, i) => (
                      <TableRow key={i}>
                        <TableCell>
                          <Skeleton className="h-4 w-32" />
                        </TableCell>
                        <TableCell>
                          <Skeleton className="h-4 w-40" />
                        </TableCell>
                        <TableCell>
                          <Skeleton className="h-4 w-24" />
                        </TableCell>
                        <TableCell>
                          <Skeleton className="h-4 w-20" />
                        </TableCell>
                        <TableCell>
                          <Skeleton className="h-4 w-56" />
                        </TableCell>
                      </TableRow>
                    ))
                  ) : data?.logs.length ? (
                    data.logs.map((log) => (
                      <TableRow key={log._id} className="hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors">
                        <TableCell className="text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">
                          {new Date(log.createdAt).toLocaleString()}
                        </TableCell>
                        <TableCell className="font-medium">
                          {log.userId ? (
                            <div className="flex flex-col">
                              <span className="text-sm">{log.userId.name}</span>
                              <span className="text-xs text-slate-500 dark:text-slate-400">
                                {log.userId.email}
                              </span>
                            </div>
                          ) : (
                            <span className="text-slate-500">System</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={ACTION_COLORS[log.action] || ""}
                          >
                            <span className="flex items-center gap-1">
                              {ACTION_ICONS[log.action]}
                              {log.action.replace(/_/g, " ")}
                            </span>
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm">
                          <span className="capitalize text-slate-700 dark:text-slate-300">
                            {log.entityType}
                          </span>
                        </TableCell>
                        <TableCell className="text-sm text-slate-700 dark:text-slate-300 max-w-md truncate">
                          {log.description}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8">
                        <p className="text-slate-600 dark:text-slate-400">
                          No activities found
                        </p>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            {data && data.pagination.totalPages > 1 && (
              <div className="flex items-center justify-between mt-6 pt-6 border-t">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Page {data.pagination.page} of {data.pagination.totalPages}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={data.pagination.page === 1}
                    onClick={() => setPage(page - 1)}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={data.pagination.page === data.pagination.totalPages}
                    onClick={() => setPage(page + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Info Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="border-blue-100 bg-blue-50 dark:border-blue-900 dark:bg-blue-950">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <LogIn className="h-5 w-5 text-blue-600 flex-shrink-0 mt-1" />
                <div>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Login Activity
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    Track user login events
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-yellow-100 bg-yellow-50 dark:border-yellow-900 dark:bg-yellow-950">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <Bell className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-1" />
                <div>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Notifications Sent
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    Monitor broadcast messages
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-red-100 bg-red-50 dark:border-red-900 dark:bg-red-950">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <Trash2 className="h-5 w-5 text-red-600 flex-shrink-0 mt-1" />
                <div>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    User Changes
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    Deactivations and reactivations
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
