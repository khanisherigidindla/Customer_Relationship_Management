import { useState } from "react";
import { Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRegister } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Eye, EyeOff, Loader2 } from "lucide-react";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["admin", "manager", "sales_executive", "support_staff"]).optional(),
  phone: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("sales_executive");
  const { login } = useAuth();
  const { toast } = useToast();
  const registerMutation = useRegister();

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { role: "sales_executive" },
  });

  const onSubmit = (data: FormData) => {
    registerMutation.mutate({ data: { ...data, role: role as never, phone: data.phone || undefined } }, {
      onSuccess: (res) => {
        const r = res as { accessToken: string; refreshToken: string; user: unknown };
        login(r.accessToken, r.refreshToken, r.user as never);
        toast({ title: "Account created!", description: "Welcome to NexusCRM." });
      },
      onError: (err: unknown) => {
        const message = (err as { data?: { message?: string } })?.data?.message ?? "Registration failed";
        toast({ title: "Registration failed", description: message, variant: "destructive" });
      },
    });
  };

  return (
    <div className="relative min-h-[100dvh] bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 flex items-center justify-center px-4 py-6">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-purple-600/20 rounded-full blur-3xl animate-pulse" />

        <div className="absolute bottom-1/3 left-1/3 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1.5s" }} />
      </div>

      <div className="relative w-full max-w-[420px]">
        <div className="text-center mb-8">

          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-primary mb-3">
            <span className="text-primary-foreground font-bold text-xl">N</span>
          </div>
          <h1 className="text-2xl font-bold text-white">NexusCRM</h1>
          <p className="text-slate-400 text-sm mt-1">Create your account</p>
        </div>

        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 sm:p-8 shadow-2xl max-h-[calc(100dvh-3rem)] overflow-auto">
          <h2 className="text-white font-semibold text-lg mb-6">Get started</h2>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name" className="text-slate-300 text-sm">Full Name</Label>
              <Input id="name" placeholder="Alex Morgan" className="bg-white/5 border-white/10 text-white placeholder:text-slate-500 focus-visible:ring-purple-500" data-testid="input-name" {...register("name")} />
              {errors.name && <p className="text-red-400 text-xs">{errors.name.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-slate-300 text-sm">Email</Label>
              <Input id="email" type="email" placeholder="you@company.com" className="bg-white/5 border-white/10 text-white placeholder:text-slate-500 focus-visible:ring-purple-500" data-testid="input-email" {...register("email")} />
              {errors.email && <p className="text-red-400 text-xs">{errors.email.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="phone" className="text-slate-300 text-sm">Phone (optional)</Label>
              <Input id="phone" placeholder="+1-555-0100" className="bg-white/5 border-white/10 text-white placeholder:text-slate-500 focus-visible:ring-purple-500" data-testid="input-phone" {...register("phone")} />
            </div>

            <div className="space-y-1.5">
              <Label className="text-slate-300 text-sm">Role</Label>
              <Select value={role} onValueChange={setRole}>
                <SelectTrigger className="bg-white/5 border-white/10 text-white focus:ring-purple-500" data-testid="select-role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="manager">Manager</SelectItem>
                  <SelectItem value="sales_executive">Sales Executive</SelectItem>
                  <SelectItem value="support_staff">Support Staff</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-slate-300 text-sm">Password</Label>
              <div className="relative">
                <Input id="password" type={showPassword ? "text" : "password"} placeholder="Min. 8 characters" className="bg-white/5 border-white/10 text-white placeholder:text-slate-500 pr-10 focus-visible:ring-purple-500" data-testid="input-password" {...register("password")} />
                <button type="button" onClick={() => setShowPassword(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-300" data-testid="button-toggle-password">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-red-400 text-xs">{errors.password.message}</p>}
            </div>

            <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold h-11" disabled={registerMutation.isPending} data-testid="button-register">
              {registerMutation.isPending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Creating account...</> : "Create account"}
            </Button>
          </form>

          <p className="text-center text-slate-400 text-sm mt-6">
            Already have an account?{" "}
            <Link href="/login" className="text-purple-400 hover:text-purple-300 font-medium" data-testid="link-login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
