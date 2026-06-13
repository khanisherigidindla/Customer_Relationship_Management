import { useState } from "react";
import { useListActivityLogs } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Activity, Search, User, Target, Building2, CheckSquare, LogIn, Edit, Trash2, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

const ACTION_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  create: Plus,
  update: Edit,
  delete: Trash2,
  register: User,
  login: LogIn,
  default: Activity,
};

const ENTITY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  lead: Target,
  customer: Building2,
  task: CheckSquare,
  user: User,
  default: Activity,
};

const ACTION_COLORS: Record<string, string> = {
  create: "bg-green-500/15 text-green-400 border-green-500/20",
  update: "bg-blue-500/15 text-blue-400 border-blue-500/20",
  delete: "bg-red-500/15 text-red-400 border-red-500/20",
  register: "bg-violet-500/15 text-violet-400 border-violet-500/20",
  login: "bg-cyan-500/15 text-cyan-400 border-cyan-500/20",
  default: "bg-muted text-muted-foreground border-border",
};

const ENTITY_TYPES = ["all", "lead", "customer", "task", "user"];

export default function ActivityPage() {
  const [search, setSearch] = useState("");
  const [entityFilter, setEntityFilter] = useState("all");
  const [page, setPage] = useState(1);

  const { data: activityData, isLoading } = useListActivityLogs({
    page,
    limit: 30,
    entityType: entityFilter !== "all" ? entityFilter : undefined,
  });

  const logs = (activityData as { logs?: unknown[] })?.logs ?? (activityData as unknown[]) ?? [];
  const total = (activityData as { total?: number })?.total ?? logs.length;
  const totalPages = Math.ceil(total / 30);

  const filtered = search
    ? logs.filter((l: unknown) => {
        const log = l as { description?: string; action?: string; entityType?: string; user?: { name?: string } };
        const searchLower = search.toLowerCase();
        return (
          log.description?.toLowerCase().includes(searchLower) ||
          log.action?.toLowerCase().includes(searchLower) ||
          log.entityType?.toLowerCase().includes(searchLower) ||
          log.user?.name?.toLowerCase().includes(searchLower)
        );
      })
    : logs;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2"><Activity className="w-5 h-5 text-primary" /> Activity Log</h1>
        <p className="text-sm text-muted-foreground mt-0.5">{total} total activity entries</p>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search activity..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} data-testid="input-search-activity" />
        </div>
        <Select value={entityFilter} onValueChange={v => { setEntityFilter(v); setPage(1); }}>
          <SelectTrigger className="w-36" data-testid="select-entity-filter">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ENTITY_TYPES.map(t => <SelectItem key={t} value={t}>{t === "all" ? "All types" : t}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4 space-y-3">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}</div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
              <Activity className="w-8 h-8 mb-2" />
              <p>No activity found</p>
            </div>
          ) : (
            <div className="divide-y divide-border/50">
              {filtered.map((log: unknown, i: number) => {
                const l = log as {
                  id?: number; action: string; entityType: string; entityId?: number;
                  description?: string; createdAt?: string; user?: { name: string; email?: string };
                };
                const ActionIcon = ACTION_ICONS[l.action] ?? ACTION_ICONS.default;
                const EntityIcon = ENTITY_ICONS[l.entityType] ?? ENTITY_ICONS.default;
                const actionColor = ACTION_COLORS[l.action] ?? ACTION_COLORS.default;
                return (
                  <div key={l.id ?? i} className="flex items-start gap-3 p-4 hover:bg-muted/20 transition-colors">
                    <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 border", actionColor)}>
                      <ActionIcon className="w-3.5 h-3.5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-medium">{l.description ?? `${l.action} ${l.entityType}`}</p>
                        <span className="text-xs text-muted-foreground flex-shrink-0">
                          {l.createdAt ? new Date(l.createdAt).toLocaleString() : ""}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-1.5">
                        {l.user?.name && (
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <User className="w-3 h-3" /> {l.user.name}
                          </span>
                        )}
                        <Badge variant="outline" className="text-[10px] h-4 px-1.5 flex items-center gap-1">
                          <EntityIcon className="w-2.5 h-2.5" />
                          {l.entityType}
                        </Badge>
                        <Badge className={cn("text-[10px] h-4 px-1.5 border", actionColor)} variant="outline">
                          {l.action}
                        </Badge>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button className="text-sm text-muted-foreground hover:text-foreground disabled:opacity-40" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>Previous</button>
          <span className="text-sm">Page {page} of {totalPages}</span>
          <button className="text-sm text-muted-foreground hover:text-foreground disabled:opacity-40" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>Next</button>
        </div>
      )}
    </div>
  );
}
