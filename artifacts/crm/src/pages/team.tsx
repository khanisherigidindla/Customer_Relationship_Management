import { useState } from "react";
import { useListUsers, useRegister, useUpdateUser, useDeleteUser } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useForm, Controller } from "react-hook-form";
import { Plus, Search, MoreVertical, Edit, Trash2, Users, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

const ROLES = ["admin", "manager", "sales_executive", "support_staff"];
const ROLE_STYLES: Record<string, string> = {
  admin: "bg-purple-500/15 text-purple-400 border-purple-500/20",
  manager: "bg-blue-500/15 text-blue-400 border-blue-500/20",
  sales_executive: "bg-green-500/15 text-green-400 border-green-500/20",
  support_staff: "bg-orange-500/15 text-orange-400 border-orange-500/20",
};

type UserForm = { name: string; email: string; password?: string; role: string; phone?: string; isActive: boolean };

function UserFormDialog({ open, onClose, existing }: { open: boolean; onClose: () => void; existing?: Record<string, unknown> }) {
  const { toast } = useToast();
  const [showPwd, setShowPwd] = useState(false);
  const createMutation = useRegister();
  const updateMutation = useUpdateUser();

  const { register, handleSubmit, control, reset, formState: { errors } } = useForm<UserForm>({
    defaultValues: existing ? {
      name: existing.name as string, email: existing.email as string,
      role: existing.role as string, phone: existing.phone as string,
      isActive: existing.isActive as boolean ?? true,
    } : { role: "sales_executive", isActive: true }
  });

  const onSubmit = (data: UserForm) => {
    if (existing) {
      updateMutation.mutate({ id: existing.id as number, data: data as never }, {
        onSuccess: () => { toast({ title: "User updated" }); onClose(); reset(); },
        onError: () => toast({ title: "Error", variant: "destructive" }),
      });
    } else {
      if (!data.password) { toast({ title: "Password required", variant: "destructive" }); return; }
      createMutation.mutate({ data: data as never }, {
        onSuccess: () => { toast({ title: "User created" }); onClose(); reset(); },
        onError: (e: unknown) => {
          const msg = (e as { data?: { message?: string } })?.data?.message ?? "Error creating user";
          toast({ title: msg, variant: "destructive" });
        },
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={v => { if (!v) { onClose(); reset(); } }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader><DialogTitle>{existing ? "Edit Team Member" : "Add Team Member"}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Name *</Label>
              <Input placeholder="Full name" data-testid="input-user-name" {...register("name", { required: true })} />
              {errors.name && <p className="text-xs text-destructive">Required</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Email *</Label>
              <Input type="email" placeholder="user@company.com" data-testid="input-user-email" {...register("email", { required: true })} />
              {errors.email && <p className="text-xs text-destructive">Required</p>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Role</Label>
              <Controller name="role" control={control} render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger data-testid="select-user-role"><SelectValue /></SelectTrigger>
                  <SelectContent>{ROLES.map(r => <SelectItem key={r} value={r}>{r.replace(/_/g, " ")}</SelectItem>)}</SelectContent>
                </Select>
              )} />
            </div>
            <div className="space-y-1.5">
              <Label>Phone</Label>
              <Input placeholder="+1-555-0100" {...register("phone")} />
            </div>
          </div>
          {!existing && (
            <div className="space-y-1.5">
              <Label>Password *</Label>
              <div className="relative">
                <Input type={showPwd ? "text" : "password"} placeholder="Min. 8 characters" className="pr-10" data-testid="input-user-password" {...register("password")} />
                <button type="button" onClick={() => setShowPwd(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}
          <div className="flex items-center justify-between">
            <Label>Active</Label>
            <Controller name="isActive" control={control} render={({ field }) => (
              <Switch checked={field.value} onCheckedChange={field.onChange} data-testid="switch-user-active" />
            )} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => { onClose(); reset(); }}>Cancel</Button>
            <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending} data-testid="button-submit-user">
              {existing ? "Update" : "Add Member"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function TeamPage() {
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editUser, setEditUser] = useState<Record<string, unknown> | undefined>();
  const { user: currentUser } = useAuth();
  const { toast } = useToast();
  const deleteMutation = useDeleteUser();

  const { data: usersData, isLoading } = useListUsers({ search: search || undefined });
  const users = (usersData as unknown[]) ?? [];

  const handleDelete = (id: number, name: string) => {
    if (id === currentUser?.id) { toast({ title: "You cannot delete yourself", variant: "destructive" }); return; }
    if (!confirm(`Delete user "${name}"?`)) return;
    deleteMutation.mutate({ id }, {
      onSuccess: () => toast({ title: "User deleted" }),
      onError: () => toast({ title: "Error", variant: "destructive" }),
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2"><Users className="w-5 h-5 text-primary" /> Team</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{users.length} team members</p>
        </div>
        <Button onClick={() => setShowForm(true)} data-testid="button-add-user">
          <Plus className="w-4 h-4 mr-2" /> Add Member
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Search team..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} data-testid="input-search-team" />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-36 w-full" />)}
        </div>
      ) : users.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Users className="w-8 h-8 mx-auto mb-2" />
          <p>No team members found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {users.map((user: unknown) => {
            const u = user as { id: number; name: string; email: string; role: string; phone?: string; isActive: boolean };
            const initials = u.name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2);
            const isCurrentUser = u.id === currentUser?.id;
            return (
              <Card key={u.id} className={cn("transition-shadow hover:shadow-md", !u.isActive && "opacity-60")}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className="bg-primary/20 text-primary font-semibold text-sm">{initials}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold text-sm">{u.name} {isCurrentUser && <span className="text-xs text-muted-foreground">(you)</span>}</p>
                        <p className="text-xs text-muted-foreground truncate max-w-[140px]">{u.email}</p>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-7 w-7" data-testid={`button-actions-user-${u.id}`}>
                          <MoreVertical className="w-3.5 h-3.5" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => { setEditUser(user as Record<string, unknown>); setShowForm(true); }}>
                          <Edit className="w-3.5 h-3.5 mr-2" /> Edit
                        </DropdownMenuItem>
                        {!isCurrentUser && (
                          <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(u.id, u.name)}>
                            <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  <div className="mt-3 flex items-center gap-2 flex-wrap">
                    <Badge className={cn("text-[10px] px-1.5 py-0.5 border capitalize", ROLE_STYLES[u.role])} variant="outline">
                      {u.role.replace(/_/g, " ")}
                    </Badge>
                    <Badge variant={u.isActive ? "default" : "secondary"} className="text-[10px] px-1.5 py-0.5">
                      {u.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  {u.phone && <p className="text-xs text-muted-foreground mt-2">{u.phone}</p>}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <UserFormDialog open={showForm} onClose={() => { setShowForm(false); setEditUser(undefined); }} existing={editUser} />
    </div>
  );
}
