import { useState } from "react";
import { Link } from "wouter";
import {
  useListLeads, useCreateLead, useUpdateLead, useDeleteLead,
  useListUsers
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useForm, Controller } from "react-hook-form";
import {
  Plus, Search, MoreVertical, Eye, Edit, Trash2,
  Target, TrendingUp, Filter, ChevronDown
} from "lucide-react";
import { cn } from "@/lib/utils";

const STATUSES = ["new", "contacted", "qualified", "proposal_sent", "negotiation", "won", "lost"];
const SOURCES = ["Website", "Referral", "LinkedIn", "Google Ads", "Email", "Conference", "Inbound", "Cold Call"];

const STATUS_STYLES: Record<string, string> = {
  new: "bg-blue-500/15 text-blue-400 border-blue-500/20",
  contacted: "bg-yellow-500/15 text-yellow-400 border-yellow-500/20",
  qualified: "bg-violet-500/15 text-violet-400 border-violet-500/20",
  proposal_sent: "bg-cyan-500/15 text-cyan-400 border-cyan-500/20",
  negotiation: "bg-orange-500/15 text-orange-400 border-orange-500/20",
  won: "bg-green-500/15 text-green-400 border-green-500/20",
  lost: "bg-red-500/15 text-red-400 border-red-500/20",
};

type LeadForm = {
  name: string; email: string; phone?: string; company?: string;
  status: string; source?: string; notes?: string; value?: number; assignedTo?: number;
};

function LeadFormDialog({ open, onClose, existing }: { open: boolean; onClose: () => void; existing?: Record<string, unknown> }) {
  const { toast } = useToast();
  const createMutation = useCreateLead();
  const updateMutation = useUpdateLead();
  const { data: users } = useListUsers({});
  const userList = (users as unknown[]) ?? [];

  const { register, handleSubmit, control, reset, formState: { errors } } = useForm<LeadForm>({
    defaultValues: existing ? {
      name: existing.name as string, email: existing.email as string, phone: existing.phone as string,
      company: existing.company as string, status: existing.status as string, source: existing.source as string,
      notes: existing.notes as string, value: existing.value as number, assignedTo: existing.assignedTo as number
    } : { status: "new" }
  });

  const onSubmit = (data: LeadForm) => {
    const payload = { ...data, value: data.value ? Number(data.value) : undefined, assignedTo: data.assignedTo ? Number(data.assignedTo) : undefined };
    if (existing) {
      updateMutation.mutate({ id: existing.id as number, data: payload as never }, {
        onSuccess: () => { toast({ title: "Lead updated" }); onClose(); reset(); },
        onError: () => toast({ title: "Error updating lead", variant: "destructive" }),
      });
    } else {
      createMutation.mutate({ data: payload as never }, {
        onSuccess: () => { toast({ title: "Lead created" }); onClose(); reset(); },
        onError: () => toast({ title: "Error creating lead", variant: "destructive" }),
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={v => { if (!v) { onClose(); reset(); } }}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{existing ? "Edit Lead" : "Add New Lead"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Name *</Label>
              <Input placeholder="Full name" data-testid="input-lead-name" {...register("name", { required: true })} />
              {errors.name && <p className="text-xs text-destructive">Required</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Email *</Label>
              <Input type="email" placeholder="email@company.com" data-testid="input-lead-email" {...register("email", { required: true })} />
              {errors.email && <p className="text-xs text-destructive">Required</p>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Phone</Label>
              <Input placeholder="+1-555-0100" {...register("phone")} />
            </div>
            <div className="space-y-1.5">
              <Label>Company</Label>
              <Input placeholder="Company Inc." {...register("company")} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Controller name="status" control={control} render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger data-testid="select-lead-status"><SelectValue /></SelectTrigger>
                  <SelectContent>{STATUSES.map(s => <SelectItem key={s} value={s}>{s.replace(/_/g, " ")}</SelectItem>)}</SelectContent>
                </Select>
              )} />
            </div>
            <div className="space-y-1.5">
              <Label>Source</Label>
              <Controller name="source" control={control} render={({ field }) => (
                <Select value={field.value ?? ""} onValueChange={field.onChange}>
                  <SelectTrigger><SelectValue placeholder="Select source" /></SelectTrigger>
                  <SelectContent>{SOURCES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              )} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Deal Value ($)</Label>
              <Input type="number" placeholder="10000" {...register("value")} />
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
          <div className="space-y-1.5">
            <Label>Notes</Label>
            <Textarea placeholder="Additional notes..." rows={3} {...register("notes")} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => { onClose(); reset(); }}>Cancel</Button>
            <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending} data-testid="button-submit-lead">
              {existing ? "Update Lead" : "Create Lead"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function LeadsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [showForm, setShowForm] = useState(false);
  const [editLead, setEditLead] = useState<Record<string, unknown> | undefined>();
  const [page, setPage] = useState(1);
  const { toast } = useToast();
  const deleteMutation = useDeleteLead();

  const { data: leadsData, isLoading } = useListLeads({
    search: search || undefined,
    status: statusFilter !== "all" ? (statusFilter as never) : undefined,
    page,
    limit: 20,
  });

  const leads = (leadsData as { leads?: unknown[] })?.leads ?? (leadsData as unknown[]) ?? [];
  const total = (leadsData as { total?: number })?.total ?? leads.length;

  const handleDelete = (id: number, name: string) => {
    if (!confirm(`Delete lead "${name}"?`)) return;
    deleteMutation.mutate({ id }, {
      onSuccess: () => toast({ title: "Lead deleted" }),
      onError: () => toast({ title: "Error deleting lead", variant: "destructive" }),
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2"><Target className="w-5 h-5 text-primary" /> Leads</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{total} total leads in pipeline</p>
        </div>
        <Button onClick={() => setShowForm(true)} data-testid="button-add-lead">
          <Plus className="w-4 h-4 mr-2" /> Add Lead
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search leads..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} data-testid="input-search-leads" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40" data-testid="select-status-filter">
            <Filter className="w-3.5 h-3.5 mr-1.5 text-muted-foreground" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            {STATUSES.map(s => <SelectItem key={s} value={s}>{s.replace(/_/g, " ")}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4 space-y-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}</div>
          ) : leads.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
              <Target className="w-8 h-8 mb-2" />
              <p>No leads found</p>
              <Button size="sm" className="mt-3" onClick={() => setShowForm(true)}>Add your first lead</Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left text-xs font-medium text-muted-foreground p-3 pl-4">Name</th>
                    <th className="text-left text-xs font-medium text-muted-foreground p-3">Company</th>
                    <th className="text-left text-xs font-medium text-muted-foreground p-3 hidden md:table-cell">Source</th>
                    <th className="text-left text-xs font-medium text-muted-foreground p-3">Status</th>
                    <th className="text-left text-xs font-medium text-muted-foreground p-3 hidden lg:table-cell">Value</th>
                    <th className="text-left text-xs font-medium text-muted-foreground p-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.map((lead: unknown) => {
                    const l = lead as { id: number; name: string; email: string; company?: string; source?: string; status: string; value?: number };
                    return (
                      <tr key={l.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                        <td className="p-3 pl-4">
                          <Link href={`/leads/${l.id}`}>
                            <div className="cursor-pointer hover:text-primary">
                              <p className="font-medium text-sm">{l.name}</p>
                              <p className="text-xs text-muted-foreground">{l.email}</p>
                            </div>
                          </Link>
                        </td>
                        <td className="p-3 text-sm">{l.company ?? "—"}</td>
                        <td className="p-3 text-sm text-muted-foreground hidden md:table-cell">{l.source ?? "—"}</td>
                        <td className="p-3">
                          <Badge className={cn("text-xs border capitalize", STATUS_STYLES[l.status])} variant="outline">
                            {l.status.replace(/_/g, " ")}
                          </Badge>
                        </td>
                        <td className="p-3 text-sm hidden lg:table-cell">
                          {l.value ? `$${l.value.toLocaleString()}` : "—"}
                        </td>
                        <td className="p-3">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-7 w-7" data-testid={`button-actions-lead-${l.id}`}>
                                <MoreVertical className="w-3.5 h-3.5" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem asChild>
                                <Link href={`/leads/${l.id}`}><span className="flex items-center gap-2 cursor-pointer"><Eye className="w-3.5 h-3.5" /> View</span></Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => { setEditLead(lead as Record<string, unknown>); setShowForm(true); }}>
                                <Edit className="w-3.5 h-3.5 mr-2" /> Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(l.id, l.name)} data-testid={`button-delete-lead-${l.id}`}>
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
            </div>
          )}
        </CardContent>
      </Card>

      <LeadFormDialog open={showForm} onClose={() => { setShowForm(false); setEditLead(undefined); }} existing={editLead} />
    </div>
  );
}
