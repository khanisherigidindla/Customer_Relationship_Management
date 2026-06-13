import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useLocation } from "wouter";
import AdminLayout from "@/layouts/admin-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertCircle,
  Send,
  CheckCircle,
  Users,
  Shield,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function AdminNotificationsPage() {
  const { isAdmin } = useAuth();
  const [, setLocation] = useLocation();
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [recipientType, setRecipientType] = useState("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalManagers: 0,
    totalExecutives: 0,
  });
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    if (!isAdmin) {
      setLocation("/login");
      return;
    }

    const fetchStats = async () => {
      try {
        const token = localStorage.getItem("nexus_access_token");
        const response = await fetch(
          "http://localhost:3000/api/admin/dashboard",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.ok) {
          const data = await response.json();
          setStats({
            totalUsers: data.stats.activeUsers,
            totalManagers: data.roles.manager,
            totalExecutives: data.roles.executive,
          });
        }
      } catch (err) {
        console.error("Error fetching stats:", err);
      } finally {
        setStatsLoading(false);
      }
    };

    fetchStats();
  }, [isAdmin, setLocation]);

  const getRecipientCount = () => {
    switch (recipientType) {
      case "all":
        return stats.totalUsers;
      case "manager":
        return stats.totalManagers;
      case "sales_executive":
        return stats.totalExecutives;
      default:
        return 0;
    }
  };

  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim() || !message.trim()) {
      setError("Title and message are required");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const token = localStorage.getItem("nexus_access_token");
      const payload =
        recipientType === "all"
          ? { title, message }
          : { title, message, role: recipientType };

      const response = await fetch(
        "http://localhost:3000/api/admin/notifications/broadcast",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to send notification");
      }

      const result = await response.json();
      setSuccess(result.message);
      setTitle("");
      setMessage("");
      setRecipientType("all");
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  if (!isAdmin) {
    return null;
  }

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-4xl">
        {/* Page Header */}
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            Send Notifications
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Broadcast notifications to users and customers
          </p>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="border-green-200 bg-green-50">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">{success}</AlertDescription>
          </Alert>
        )}

        {/* Main Form Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Send className="h-5 w-5 text-blue-600" />
              Broadcast Message
            </CardTitle>
            <CardDescription>
              Send notifications to selected users or roles
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSendNotification} className="space-y-6">
              {/* Title */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Notification Title *
                </label>
                <Input
                  placeholder="e.g., System Maintenance"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="max-w-md"
                  disabled={loading}
                />
              </div>

              {/* Message */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Message *
                </label>
                <Textarea
                  placeholder="Enter your notification message..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={5}
                  disabled={loading}
                  className="resize-none"
                />
                <p className="text-xs text-slate-500">
                  {message.length} / 500 characters
                </p>
              </div>

              {/* Recipient Type */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Send To *
                </label>
                <Select value={recipientType} onValueChange={setRecipientType} disabled={loading}>
                  <SelectTrigger className="max-w-md">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">
                      All Active Users ({stats.totalUsers})
                    </SelectItem>
                    <SelectItem value="manager">
                      Managers Only ({stats.totalManagers})
                    </SelectItem>
                    <SelectItem value="sales_executive">
                      Sales Executives ({stats.totalExecutives})
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Send Button */}
              <Button
                type="submit"
                disabled={loading || !title.trim() || !message.trim()}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {loading ? (
                  <>
                    <span className="animate-spin mr-2">⏳</span>
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Send Notification
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Info Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="border-blue-100 bg-blue-50 dark:border-blue-900 dark:bg-blue-950">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <Users className="h-5 w-5 text-blue-600 flex-shrink-0 mt-1" />
                <div>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Total Active Users
                  </p>
                  {statsLoading ? (
                    <Skeleton className="h-6 w-12 mt-1" />
                  ) : (
                    <p className="text-2xl font-bold text-blue-600">
                      {stats.totalUsers}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-green-100 bg-green-50 dark:border-green-900 dark:bg-green-950">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <Shield className="h-5 w-5 text-green-600 flex-shrink-0 mt-1" />
                <div>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Managers
                  </p>
                  {statsLoading ? (
                    <Skeleton className="h-6 w-12 mt-1" />
                  ) : (
                    <p className="text-2xl font-bold text-green-600">
                      {stats.totalManagers}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-purple-100 bg-purple-50 dark:border-purple-900 dark:bg-purple-950">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <Zap className="h-5 w-5 text-purple-600 flex-shrink-0 mt-1" />
                <div>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Sales Executives
                  </p>
                  {statsLoading ? (
                    <Skeleton className="h-6 w-12 mt-1" />
                  ) : (
                    <p className="text-2xl font-bold text-purple-600">
                      {stats.totalExecutives}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tips Card */}
        <Card className="border-amber-100 bg-amber-50 dark:border-amber-900 dark:bg-amber-950">
          <CardHeader>
            <CardTitle className="text-base">Tips for Effective Notifications</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p className="flex items-start gap-2">
              <span className="text-amber-600 font-bold flex-shrink-0">•</span>
              <span>Keep titles concise and action-oriented</span>
            </p>
            <p className="flex items-start gap-2">
              <span className="text-amber-600 font-bold flex-shrink-0">•</span>
              <span>Include specific details about system maintenance or updates</span>
            </p>
            <p className="flex items-start gap-2">
              <span className="text-amber-600 font-bold flex-shrink-0">•</span>
              <span>Use clear and professional language</span>
            </p>
            <p className="flex items-start gap-2">
              <span className="text-amber-600 font-bold flex-shrink-0">•</span>
              <span>Target specific roles when appropriate to reduce noise</span>
            </p>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
