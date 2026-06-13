import { useState } from "react";
import {
  useListTasks, useCreateTask, useUpdateTask, useDeleteTask,
  useListUsers, useListLeads
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useForm, Controller } from "react-hook-form";
import { Plus, MoreVertical, Edit, Trash2, CheckSquare, Clock, AlertCircle, CheckCircle2, Circle, Grip } from "lucide-react";
import { cn } from "@/lib/utils";

const STATUSES = ["pending", "in_progress", "completed", "cancelled"];
const PRIORITIES = ["low", "medium", "high", "urgent"];

const PRIORITY_STYLES: Record<string, string> = {
  urgent: "bg-red-500/15 text-red-400 border-red-500/20",
  high: "bg-orange-500/15 text-orange-400 border-orange-500/20",
  medium: "bg-yellow-500/15 text-yellow-400 border-yellow-500/20",
  low: "bg-green-500/15 text-green-400 border-green-500/20",
};

const STATUS_CONFIG = {
  pending: { label: "Pending", icon: Circle, color: "text-muted-foreground" },
  in_progress: { label: "In Progress", icon: Clock, color: "text-blue-400" },
  completed: { label: "Completed", icon: CheckCircle2, color: "text-green-400" },
  cancelled: { label: "Cancelled", icon: AlertCircle, color: "text-red-400" },
};

type TaskForm = {
  title: string; description?: string; status: string; priority: string;
  dueDate?: string; assignedTo?: number; relatedLeadId?: number;
};

function TaskFormDialog({ open, onClose, existing }: { open: boolean; onClose: () => void; existing?: Record<string, unknown> }) {
  const { toast } = useToast();
  const createMutation = useCreateTask();
  const updateMutation = useUpdateTask();
  const { data: users } = useListUsers({});
  const { data: leadsData } = useListLeads({ limit: 50 });
  const userList = (users as unknown[]) ?? [];
  const leads = (leadsData as { leads?: unknown[] })?.leads ?? (leadsData as unknown[]) ?? [];

  const { register, handleSubmit, control, reset, formState: { errors } } = useForm<TaskForm>({
    defaultValues: existing ? {
      title: existing.title as string, description: existing.description as string,
      status: existing.status as string, priority: existing.priority as string,
      dueDate: existing.dueDate ? (existing.dueDate as string).split("T")[0] : undefined,
      assignedTo: existing.assignedTo as number,
    } : { status: "pending", priority: "medium" }
  });

  const onSubmit = (data: TaskForm) => {
    const payload = {
      ...data,
      assignedTo: data.assignedTo ? Number(data.assignedTo) : undefined,
      relatedLeadId: data.relatedLeadId ? Number(data.relatedLeadId) : undefined,
    };
    if (existing) {
      updateMutation.mutate({ id: existing.id as number, data: payload as never }, {
        onSuccess: () => { toast({ title: "Task updated" }); onClose(); reset(); },
        onError: () => toast({ title: "Error", variant: "destructive" }),
      });
    } else {
      createMutation.mutate({ data: payload as never }, {
        onSuccess: () => { toast({ title: "Task created" }); onClose(); reset(); },
        onError: () => toast({ title: "Error", variant: "destructive" }),
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={v => { if (!v) { onClose(); reset(); } }}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader><DialogTitle>{existing ? "Edit Task" : "Create Task"}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Title *</Label>
            <Input placeholder="Task title" data-testid="input-task-title" {...register("title", { required: true })} />
            {errors.title && <p className="text-xs text-destructive">Required</p>}
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea placeholder="Task details..." rows={2} {...register("description")} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Controller name="status" control={control} render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger data-testid="select-task-status"><SelectValue /></SelectTrigger>
                  <SelectContent>{STATUSES.map(s => <SelectItem key={s} value={s}>{s.replace(/_/g, " ")}</SelectItem>)}</SelectContent>
                </Select>
              )} />
            </div>
            <div className="space-y-1.5">
              <Label>Priority</Label>
              <Controller name="priority" control={control} render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger data-testid="select-task-priority"><SelectValue /></SelectTrigger>
                  <SelectContent>{PRIORITIES.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                </Select>
              )} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Due Date</Label>
              <Input type="date" {...register("dueDate")} />
            </div>
            <div className="space-y-1.5">
              <Label>Assign To</Label>
              <Controller name="assignedTo" control={control} render={({ field }) => (
                <Select value={field.value?.toString() ?? ""} onValueChange={v => field.onChange(Number(v))}>
                  <SelectTrigger><SelectValue placeholder="Select user" /></SelectTrigger>
                  <SelectContent>{userList.map((u: unknown) => { const usr = u as { id: number; name: string }; return <SelectItem key={usr.id} value={usr.id.toString()}>{usr.name}</SelectItem>; })}</SelectContent>
                </Select>
              )} />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => { onClose(); reset(); }}>Cancel</Button>
            <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending} data-testid="button-submit-task">
              {existing ? "Update Task" : "Create Task"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function TaskCard({ task, onEdit, onDelete, onStatusChange }: {
  task: Record<string, unknown>;
  onEdit: () => void;
  onDelete: () => void;
  onStatusChange: (status: string) => void;
}) {
  const t = task;
  const statusCfg = STATUS_CONFIG[t.status as keyof typeof STATUS_CONFIG] ?? STATUS_CONFIG.pending;
  const StatusIcon = statusCfg.icon;
  const isOverdue = t.dueDate && new Date(t.dueDate as string) < new Date() && t.status !== "completed";

  return (
    <div className="bg-card border border-card-border rounded-lg p-3 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2 flex-1 min-w-0">
          <button
            onClick={() => onStatusChange(t.status === "completed" ? "pending" : "completed")}
            className={cn("mt-0.5 flex-shrink-0 transition-colors", statusCfg.color)}
          >
            <StatusIcon className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <p className={cn("text-sm font-medium leading-tight", t.status === "completed" && "line-through text-muted-foreground")}>
              {t.title as string}
            </p>
            {t.description && <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{t.description as string}</p>}
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-6 w-6 flex-shrink-0">
              <MoreVertical className="w-3 h-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onEdit}><Edit className="w-3.5 h-3.5 mr-2" /> Edit</DropdownMenuItem>
            <DropdownMenuItem className="text-destructive" onClick={onDelete}><Trash2 className="w-3.5 h-3.5 mr-2" /> Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="flex items-center gap-2 mt-2.5">
        <Badge className={cn("text-[10px] px-1.5 py-0.5 border", PRIORITY_STYLES[t.priority as string])} variant="outline">
          {t.priority as string}
        </Badge>
        {t.dueDate && (
          <span className={cn("text-[10px]", isOverdue ? "text-red-400" : "text-muted-foreground")}>
            {isOverdue && "⚠ "}Due {new Date(t.dueDate as string).toLocaleDateString()}
          </span>
        )}
      </div>
    </div>
  );
}

export default function TasksPage() {
  const [showForm, setShowForm] = useState(false);
  const [editTask, setEditTask] = useState<Record<string, unknown> | undefined>();
  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban");
  const { toast } = useToast();
  const deleteMutation = useDeleteTask();
  const updateMutation = useUpdateTask();

  const { data: tasksData, isLoading } = useListTasks({ limit: 100 });
  const tasks = (tasksData as { tasks?: unknown[] })?.tasks ?? (tasksData as unknown[]) ?? [];

  const handleDelete = (id: number, title: string) => {
    if (!confirm(`Delete task "${title}"?`)) return;
    deleteMutation.mutate({ id }, {
      onSuccess: () => toast({ title: "Task deleted" }),
      onError: () => toast({ title: "Error", variant: "destructive" }),
    });
  };

  const handleStatusChange = (id: number, status: string) => {
    updateMutation.mutate({ id, data: { status: status as never } }, {
      onSuccess: () => {},
      onError: () => toast({ title: "Error", variant: "destructive" }),
    });
  };

  const tasksByStatus = STATUSES.reduce((acc, s) => {
    acc[s] = tasks.filter((t: unknown) => (t as { status: string }).status === s);
    return acc;
  }, {} as Record<string, unknown[]>);

  const totalTasks = tasks.length;
  const completedCount = tasksByStatus.completed?.length ?? 0;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2"><CheckSquare className="w-5 h-5 text-primary" /> Tasks</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{completedCount}/{totalTasks} completed</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-border overflow-hidden">
            <button onClick={() => setViewMode("kanban")} className={cn("px-3 py-1.5 text-xs font-medium transition-colors", viewMode === "kanban" ? "bg-primary text-primary-foreground" : "hover:bg-muted")} data-testid="button-kanban-view">
              <Grip className="w-3.5 h-3.5" />
            </button>
            <button onClick={() => setViewMode("list")} className={cn("px-3 py-1.5 text-xs font-medium transition-colors", viewMode === "list" ? "bg-primary text-primary-foreground" : "hover:bg-muted")} data-testid="button-list-view">
              <CheckSquare className="w-3.5 h-3.5" />
            </button>
          </div>
          <Button onClick={() => setShowForm(true)} data-testid="button-add-task">
            <Plus className="w-4 h-4 mr-2" /> Add Task
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-64 w-full" />)}
        </div>
      ) : viewMode === "kanban" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 overflow-x-auto">
          {STATUSES.map(status => {
            const cfg = STATUS_CONFIG[status as keyof typeof STATUS_CONFIG];
            const StatusIcon = cfg.icon;
            const colTasks = tasksByStatus[status] ?? [];
            return (
              <div key={status} className="bg-muted/30 rounded-xl p-3 min-h-[300px]">
                <div className="flex items-center justify-between mb-3">
                  <div className={cn("flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide", cfg.color)}>
                    <StatusIcon className="w-3.5 h-3.5" />
                    {cfg.label}
                  </div>
                  <Badge variant="secondary" className="text-xs h-5 px-1.5">{colTasks.length}</Badge>
                </div>
                <div className="space-y-2">
                  {colTasks.map((task: unknown) => {
                    const t = task as { id: number; title: string };
                    return (
                      <TaskCard
                        key={t.id}
                        task={task as Record<string, unknown>}
                        onEdit={() => { setEditTask(task as Record<string, unknown>); setShowForm(true); }}
                        onDelete={() => handleDelete(t.id, t.title)}
                        onStatusChange={s => handleStatusChange(t.id, s)}
                      />
                    );
                  })}
                  {colTasks.length === 0 && (
                    <div className="border-2 border-dashed border-border rounded-lg p-4 text-center text-xs text-muted-foreground">
                      No tasks
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="p-0">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left text-xs font-medium text-muted-foreground p-3 pl-4">Title</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-3 hidden sm:table-cell">Status</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-3">Priority</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-3 hidden md:table-cell">Due Date</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {tasks.length === 0 ? (
                  <tr><td colSpan={5} className="text-center py-12 text-muted-foreground text-sm">No tasks found</td></tr>
                ) : tasks.map((task: unknown) => {
                  const t = task as { id: number; title: string; status: string; priority: string; dueDate?: string };
                  const isOverdue = t.dueDate && new Date(t.dueDate) < new Date() && t.status !== "completed";
                  const cfg = STATUS_CONFIG[t.status as keyof typeof STATUS_CONFIG] ?? STATUS_CONFIG.pending;
                  const StatusIcon = cfg.icon;
                  return (
                    <tr key={t.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                      <td className="p-3 pl-4">
                        <div className="flex items-center gap-2">
                          <StatusIcon className={cn("w-4 h-4 flex-shrink-0", cfg.color)} />
                          <span className={cn("text-sm font-medium", t.status === "completed" && "line-through text-muted-foreground")}>{t.title}</span>
                        </div>
                      </td>
                      <td className="p-3 hidden sm:table-cell">
                        <Badge variant="outline" className="text-xs capitalize">{t.status.replace(/_/g, " ")}</Badge>
                      </td>
                      <td className="p-3">
                        <Badge className={cn("text-xs border capitalize", PRIORITY_STYLES[t.priority])} variant="outline">{t.priority}</Badge>
                      </td>
                      <td className={cn("p-3 text-sm hidden md:table-cell", isOverdue && "text-red-400")}>
                        {t.dueDate ? new Date(t.dueDate).toLocaleDateString() : "—"}
                      </td>
                      <td className="p-3">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-7 w-7">
                              <MoreVertical className="w-3.5 h-3.5" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => { setEditTask(task as Record<string, unknown>); setShowForm(true); }}>
                              <Edit className="w-3.5 h-3.5 mr-2" /> Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(t.id, t.title)}>
                              <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      <TaskFormDialog open={showForm} onClose={() => { setShowForm(false); setEditTask(undefined); }} existing={editTask} />
    </div>
  );
}
