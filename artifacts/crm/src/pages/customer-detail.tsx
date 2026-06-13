import { useRoute, Link } from "wouter";
import { useGetCustomer } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Mail, Phone, Building2, MapPin, DollarSign, Briefcase, Calendar } from "lucide-react";

export default function CustomerDetailPage() {
  const [, params] = useRoute("/customers/:id");
  const id = Number(params?.id);
  const { data: customer, isLoading } = useGetCustomer({ id });
  const c = customer as Record<string, unknown> | undefined;

  if (isLoading) {
    return <div className="space-y-4"><Skeleton className="h-8 w-40" /><Skeleton className="h-64 w-full" /></div>;
  }

  if (!c) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground">Customer not found.</p>
        <Button asChild className="mt-4" variant="outline"><Link href="/customers">Back</Link></Button>
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-3xl">
      <Button variant="ghost" size="sm" asChild data-testid="button-back">
        <Link href="/customers"><ArrowLeft className="w-4 h-4 mr-1" /> Customers</Link>
      </Button>

      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-primary/15 flex items-center justify-center flex-shrink-0">
          <Building2 className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h1 className="text-xl font-bold">{c.customerName as string}</h1>
          <p className="text-muted-foreground text-sm">{c.company as string}</p>
          {c.industry && <Badge variant="secondary" className="mt-1 text-xs">{c.industry as string}</Badge>}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Contact Details</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-2 text-sm">
              <Mail className="w-4 h-4 text-muted-foreground" />
              <a href={`mailto:${c.email}`} className="hover:text-primary">{c.email as string}</a>
            </div>
            {c.phone && (
              <div className="flex items-center gap-2 text-sm">
                <Phone className="w-4 h-4 text-muted-foreground" />
                <span>{c.phone as string}</span>
              </div>
            )}
            {c.address && (
              <div className="flex items-start gap-2 text-sm">
                <MapPin className="w-4 h-4 text-muted-foreground mt-0.5" />
                <span className="text-muted-foreground">{c.address as string}</span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Business Info</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {c.revenue && (
              <div className="flex items-center gap-2 text-sm">
                <DollarSign className="w-4 h-4 text-muted-foreground" />
                <span className="font-semibold text-emerald-500">${(c.revenue as number).toLocaleString()}</span>
                <span className="text-muted-foreground">annual revenue</span>
              </div>
            )}
            <div className="flex items-center gap-2 text-sm">
              <Briefcase className="w-4 h-4 text-muted-foreground" />
              <span>{(c.industry as string) ?? "Industry not specified"}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <span>Customer since {c.createdAt ? new Date(c.createdAt as string).toLocaleDateString() : "—"}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {c.notes && (
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Notes</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{c.notes as string}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
