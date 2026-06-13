import { useRoute, Link } from "wouter";
import { useGetLead, useUpdateLead } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Mail, Phone, Building2, Globe, DollarSign, Calendar, User } from "lucide-react";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<string, string> = {
  new: "bg-blue-500/15 text-blue-400 border-blue-500/20",
  contacted: "bg-yellow-500/15 text-yellow-400 border-yellow-500/20",
  qualified: "bg-violet-500/15 text-violet-400 border-violet-500/20",
  proposal_sent: "bg-cyan-500/15 text-cyan-400 border-cyan-500/20",
  negotiation: "bg-orange-500/15 text-orange-400 border-orange-500/20",
  won: "bg-green-500/15 text-green-400 border-green-500/20",
  lost: "bg-red-500/15 text-red-400 border-red-500/20",
};

const STATUSES = ["new", "contacted", "qualified", "proposal_sent", "negotiation", "won", "lost"];

export default function LeadDetailPage() {
  const [, params] = useRoute("/leads/:id");
  const id = Number(params?.id);
  const { toast } = useToast();
  const { data: lead, isLoading } = useGetLead({ id });
  const updateMutation = useUpdateLead();

  const l = lead as Record<string, unknown> | undefined;

  const updateStatus = (status: string) => {
    updateMutation.mutate({ id, data: { status: status as never } }, {
      onSuccess: () => toast({ title: "Status updated" }),
      onError: () => toast({ title: "Error", variant: "destructive" }),
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!l) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground">Lead not found.</p>
        <Button asChild className="mt-4" variant="outline"><Link href="/leads">Back to leads</Link></Button>
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" asChild data-testid="button-back">
          <Link href="/leads"><ArrowLeft className="w-4 h-4 mr-1" /> Leads</Link>
        </Button>
      </div>

      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold">{l.name as string}</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{l.company as string}</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={l.status as string} onValueChange={updateStatus}>
            <SelectTrigger className="w-40" data-testid="select-lead-status">
              <Badge className={cn("text-xs border capitalize", STATUS_STYLES[l.status as string])} variant="outline">
                {(l.status as string).replace(/_/g, " ")}
              </Badge>
            </SelectTrigger>
            <SelectContent>
              {STATUSES.map(s => <SelectItem key={s} value={s}>{s.replace(/_/g, " ")}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Contact Information</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-2 text-sm">
              <Mail className="w-4 h-4 text-muted-foreground" />
              <a href={`mailto:${l.email}`} className="hover:text-primary">{l.email as string}</a>
            </div>
            {l.phone && (
              <div className="flex items-center gap-2 text-sm">
                <Phone className="w-4 h-4 text-muted-foreground" />
                <span>{l.phone as string}</span>
              </div>
            )}
            {l.company && (
              <div className="flex items-center gap-2 text-sm">
                <Building2 className="w-4 h-4 text-muted-foreground" />
                <span>{l.company as string}</span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Deal Details</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-2 text-sm">
              <DollarSign className="w-4 h-4 text-muted-foreground" />
              <span className="font-semibold">{l.value ? `$${(l.value as number).toLocaleString()}` : "No value set"}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Globe className="w-4 h-4 text-muted-foreground" />
              <span>{(l.source as string) ?? "Unknown source"}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <span>{l.createdAt ? new Date(l.createdAt as string).toLocaleDateString() : "—"}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {l.notes && (
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Notes</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{l.notes as string}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
