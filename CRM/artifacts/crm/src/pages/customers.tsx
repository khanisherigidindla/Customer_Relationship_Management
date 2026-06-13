import { useState } from "react";
import { Link } from "wouter";
import { useListCustomers, useCreateCustomer, useUpdateCustomer, useDeleteCustomer } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { Plus, Search, MoreVertical, Eye, Edit, Trash2, Building2 } from "lucide-react";

const INDUSTRIES = ["Technology", "Manufacturing", "Healthcare", "Retail", "Finance", "Energy", "Education", "Other"];

type CustomerForm = {
  customerName: string; company: string; email: string; phone?: string;
  address?: string; industry?: string; notes?: string; revenue?: number;
};

function CustomerFormDialog({ open, onClose, existing }: { open: boolean; onClose: () => void; existing?: Record<string, unknown> }) {
  const { toast } = useToast();
  const createMutation = useCreateCustomer();
  const updateMutation = useUpdateCustomer();

  const { register, handleSubmit, reset, formState: { errors } } = useForm<CustomerForm>({
    defaultValues: existing ? {
      customerName: existing.customerName as string, company: existing.company as string,
      email: existing.email as string, phone: existing.phone as string,
      address: existing.address as string, industry: existing.industry as string,
      notes: existing.notes as string, revenue: existing.revenue as number,
    } : {}
  });

  const onSubmit = (data: CustomerForm) => {
    const payload = { ...data, revenue: data.revenue ? Number(data.revenue) : undefined };
    if (existing) {
      updateMutation.mutate({ id: existing.id as number, data: payload as never }, {
        onSuccess: () => { toast({ title: "Customer updated" }); onClose(); reset(); },
        onError: () => toast({ title: "Error", variant: "destructive" }),
      });
    } else {
      createMutation.mutate({ data: payload as never }, {
        onSuccess: () => { toast({ title: "Customer created" }); onClose(); reset(); },
        onError: () => toast({ title: "Error", variant: "destructive" }),
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={v => { if (!v) { onClose(); reset(); } }}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader><DialogTitle>{existing ? "Edit Customer" : "Add Customer"}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Contact Name *</Label>
              <Input placeholder="John Doe" data-testid="input-customer-name" {...register("customerName", { required: true })} />
              {errors.customerName && <p className="text-xs text-destructive">Required</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Company *</Label>
              <Input placeholder="Acme Corp" {...register("company", { required: true })} />
              {errors.company && <p className="text-xs text-destructive">Required</p>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Email *</Label>
              <Input type="email" placeholder="contact@company.com" data-testid="input-customer-email" {...register("email", { required: true })} />
              {errors.email && <p className="text-xs text-destructive">Required</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Phone</Label>
              <Input placeholder="+1-555-0100" {...register("phone")} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Industry</Label>
              <Input list="industry-list" placeholder="Technology" {...register("industry")} />
              <datalist id="industry-list">{INDUSTRIES.map(i => <option key={i} value={i} />)}</datalist>
            </div>
            <div className="space-y-1.5">
              <Label>Revenue ($)</Label>
              <Input type="number" placeholder="50000" {...register("revenue")} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Address</Label>
            <Input placeholder="123 Business Ave, City, State" {...register("address")} />
          </div>
          <div className="space-y-1.5">
            <Label>Notes</Label>
            <Textarea placeholder="Additional notes..." rows={3} {...register("notes")} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => { onClose(); reset(); }}>Cancel</Button>
            <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending} data-testid="button-submit-customer">
              {existing ? "Update" : "Create Customer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function CustomersPage() {
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editCustomer, setEditCustomer] = useState<Record<string, unknown> | undefined>();
  const { toast } = useToast();
  const deleteMutation = useDeleteCustomer();

  const { data: customersData, isLoading } = useListCustomers({ search: search || undefined, limit: 50 });
  const customers = (customersData as { customers?: unknown[] })?.customers ?? (customersData as unknown[]) ?? [];
  const total = (customersData as { total?: number })?.total ?? customers.length;

  const handleDelete = (id: number, name: string) => {
    if (!confirm(`Delete customer "${name}"?`)) return;
    deleteMutation.mutate({ id }, {
      onSuccess: () => toast({ title: "Customer deleted" }),
      onError: () => toast({ title: "Error", variant: "destructive" }),
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2"><Building2 className="w-5 h-5 text-primary" /> Customers</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{total} active accounts</p>
        </div>
        <Button onClick={() => setShowForm(true)} data-testid="button-add-customer">
          <Plus className="w-4 h-4 mr-2" /> Add Customer
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Search customers..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} data-testid="input-search-customers" />
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4 space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
          ) : customers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
              <Building2 className="w-8 h-8 mb-2" />
              <p>No customers found</p>
              <Button size="sm" className="mt-3" onClick={() => setShowForm(true)}>Add first customer</Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left text-xs font-medium text-muted-foreground p-3 pl-4">Customer</th>
                    <th className="text-left text-xs font-medium text-muted-foreground p-3 hidden md:table-cell">Industry</th>
                    <th className="text-left text-xs font-medium text-muted-foreground p-3 hidden lg:table-cell">Revenue</th>
                    <th className="text-left text-xs font-medium text-muted-foreground p-3 hidden sm:table-cell">Email</th>
                    <th className="text-left text-xs font-medium text-muted-foreground p-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((c: unknown) => {
                    const cust = c as { id: number; customerName: string; company: string; email: string; industry?: string; revenue?: number };
                    return (
                      <tr key={cust.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                        <td className="p-3 pl-4">
                          <Link href={`/customers/${cust.id}`}>
                            <div className="cursor-pointer hover:text-primary">
                              <p className="font-medium text-sm">{cust.customerName}</p>
                              <p className="text-xs text-muted-foreground">{cust.company}</p>
                            </div>
                          </Link>
                        </td>
                        <td className="p-3 text-sm hidden md:table-cell">
                          {cust.industry ? <Badge variant="secondary" className="text-xs">{cust.industry}</Badge> : "—"}
                        </td>
                        <td className="p-3 text-sm hidden lg:table-cell font-medium text-emerald-500">
                          {cust.revenue ? `$${cust.revenue.toLocaleString()}` : "—"}
                        </td>
                        <td className="p-3 text-sm text-muted-foreground hidden sm:table-cell">{cust.email}</td>
                        <td className="p-3">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-7 w-7" data-testid={`button-actions-customer-${cust.id}`}>
                                <MoreVertical className="w-3.5 h-3.5" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem asChild>
                                <Link href={`/customers/${cust.id}`}><span className="flex items-center gap-2 cursor-pointer"><Eye className="w-3.5 h-3.5" /> View</span></Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => { setEditCustomer(c as Record<string, unknown>); setShowForm(true); }}>
                                <Edit className="w-3.5 h-3.5 mr-2" /> Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(cust.id, cust.customerName)}>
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

      <CustomerFormDialog open={showForm} onClose={() => { setShowForm(false); setEditCustomer(undefined); }} existing={editCustomer} />
    </div>
  );
}
