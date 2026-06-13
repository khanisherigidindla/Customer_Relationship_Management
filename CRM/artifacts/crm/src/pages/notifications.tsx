import { useListNotifications, useMarkNotificationRead, useMarkAllNotificationsRead, useDeleteNotification } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Bell, CheckCheck, Trash2, Info, Target, CheckSquare, AlertCircle, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

const TYPE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  lead_assigned: Target,
  task_assigned: CheckSquare,
  reminder: Clock,
  system: Info,
  default: Bell,
};

const TYPE_COLORS: Record<string, string> = {
  lead_assigned: "text-violet-400",
  task_assigned: "text-blue-400",
  reminder: "text-orange-400",
  system: "text-cyan-400",
  default: "text-muted-foreground",
};

export default function NotificationsPage() {
  const { toast } = useToast();
  const markReadMutation = useMarkNotificationRead();
  const markAllMutation = useMarkAllNotificationsRead();
  const deleteMutation = useDeleteNotification();

  const { data: allData, isLoading: allLoading } = useListNotifications({ limit: 50 });
  const { data: unreadData } = useListNotifications({ unreadOnly: true, limit: 50 });

  const allNotifs = (allData as { notifications?: unknown[] })?.notifications ?? (allData as unknown[]) ?? [];
  const unreadNotifs = (unreadData as { notifications?: unknown[] })?.notifications ?? (unreadData as unknown[]) ?? [];
  const unreadCount = (unreadData as { unreadCount?: number })?.unreadCount ?? unreadNotifs.length;

  const handleMarkRead = (id: number) => {
    markReadMutation.mutate({ id }, { onError: () => toast({ title: "Error", variant: "destructive" }) });
  };

  const handleMarkAll = () => {
    markAllMutation.mutate(undefined as never, {
      onSuccess: () => toast({ title: "All notifications marked as read" }),
      onError: () => toast({ title: "Error", variant: "destructive" }),
    });
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate({ id }, { onError: () => toast({ title: "Error", variant: "destructive" }) });
  };

  function NotificationList({ items, loading }: { items: unknown[]; loading?: boolean }) {
    if (loading) return <div className="space-y-2 p-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>;
    if (items.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
          <Bell className="w-8 h-8 mb-2" />
          <p>No notifications</p>
        </div>
      );
    }
    return (
      <div className="divide-y divide-border">
        {items.map((notif: unknown) => {
          const n = notif as { id: number; title: string; message: string; type: string; isRead: boolean; createdAt?: string };
          const Icon = TYPE_ICONS[n.type] ?? TYPE_ICONS.default;
          const iconColor = TYPE_COLORS[n.type] ?? TYPE_COLORS.default;
          return (
            <div
              key={n.id}
              className={cn(
                "flex items-start gap-3 p-4 hover:bg-muted/30 transition-colors group",
                !n.isRead && "bg-primary/5"
              )}
            >
              <div className={cn("mt-0.5 flex-shrink-0", iconColor)}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className={cn("text-sm", !n.isRead && "font-semibold")}>{n.title}</p>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {!n.isRead && (
                      <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleMarkRead(n.id)} title="Mark read" data-testid={`button-mark-read-${n.id}`}>
                        <CheckCheck className="w-3.5 h-3.5" />
                      </Button>
                    )}
                    <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive hover:text-destructive" onClick={() => handleDelete(n.id)} title="Delete" data-testid={`button-delete-notif-${n.id}`}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">{n.message}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {n.createdAt ? new Date(n.createdAt).toLocaleString() : ""}
                </p>
              </div>
              {!n.isRead && <div className="w-2 h-2 rounded-full bg-primary mt-1.5 flex-shrink-0" />}
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-2xl">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Bell className="w-5 h-5 text-primary" /> Notifications
            {unreadCount > 0 && <Badge className="text-xs">{unreadCount}</Badge>}
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">{unreadCount} unread notifications</p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={handleMarkAll} disabled={markAllMutation.isPending} data-testid="button-mark-all-read">
            <CheckCheck className="w-4 h-4 mr-2" /> Mark all read
          </Button>
        )}
      </div>

      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all" data-testid="tab-all-notifs">All</TabsTrigger>
          <TabsTrigger value="unread" data-testid="tab-unread-notifs">
            Unread {unreadCount > 0 && `(${unreadCount})`}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="all" className="mt-4">
          <Card><CardContent className="p-0"><NotificationList items={allNotifs} loading={allLoading} /></CardContent></Card>
        </TabsContent>
        <TabsContent value="unread" className="mt-4">
          <Card><CardContent className="p-0"><NotificationList items={unreadNotifs} /></CardContent></Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
