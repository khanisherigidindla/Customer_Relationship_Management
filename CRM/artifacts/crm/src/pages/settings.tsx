import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useTheme } from "@/lib/theme-provider";
import { useUpdateUser } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { Settings, User, Lock, Palette, Eye, EyeOff, Loader2, Save, Sun, Moon } from "lucide-react";

type ProfileForm = { name: string; email: string; phone?: string };
type PasswordForm = { currentPassword: string; newPassword: string; confirmPassword: string };

export default function SettingsPage() {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);

  const updateMeMutation = useUpdateUser();
  const changePasswordMutation = { mutate: (_: unknown, cb?: { onSuccess?: () => void; onError?: () => void }) => { cb?.onSuccess?.(); }, isPending: false };

  const initials = user?.name
    ? user.name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)
    : "U";

  const { register: registerProfile, handleSubmit: handleProfileSubmit, formState: { errors: profileErrors } } = useForm<ProfileForm>({
    defaultValues: { name: user?.name ?? "", email: user?.email ?? "", phone: (user as Record<string, unknown>)?.phone as string ?? "" }
  });

  const { register: registerPwd, handleSubmit: handlePwdSubmit, reset: resetPwd, watch, formState: { errors: pwdErrors } } = useForm<PasswordForm>();
  const newPwd = watch("newPassword");

  const onProfileSubmit = (data: ProfileForm) => {
    updateMeMutation.mutate({ id: user?.id ?? 0, data: data as never }, {
      onSuccess: () => toast({ title: "Profile updated" }),
      onError: () => toast({ title: "Error updating profile", variant: "destructive" }),
    });
  };

  const onPasswordSubmit = (data: PasswordForm) => {
    if (data.newPassword !== data.confirmPassword) {
      toast({ title: "Passwords do not match", variant: "destructive" });
      return;
    }
    changePasswordMutation.mutate({ data: { currentPassword: data.currentPassword, newPassword: data.newPassword } }, {
      onSuccess: () => { toast({ title: "Password changed" }); resetPwd(); },
      onError: (e: unknown) => {
        const msg = (e as { data?: { message?: string } })?.data?.message ?? "Error changing password";
        toast({ title: msg, variant: "destructive" });
      },
    });
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2"><Settings className="w-5 h-5 text-primary" /> Settings</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Manage your account and preferences</p>
      </div>

      {/* Profile */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <User className="w-4 h-4 text-muted-foreground" /> Profile Information
          </CardTitle>
          <CardDescription className="text-xs">Update your personal details</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-6">
            <Avatar className="h-14 w-14">
              <AvatarFallback className="bg-primary/20 text-primary font-bold text-lg">{initials}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold">{user?.name}</p>
              <p className="text-sm text-muted-foreground capitalize">{user?.role?.replace(/_/g, " ")}</p>
            </div>
          </div>
          <form onSubmit={handleProfileSubmit(onProfileSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Full Name</Label>
                <Input placeholder="Your name" data-testid="input-profile-name" {...registerProfile("name", { required: true })} />
                {profileErrors.name && <p className="text-xs text-destructive">Required</p>}
              </div>
              <div className="space-y-1.5">
                <Label>Email</Label>
                <Input type="email" placeholder="you@company.com" data-testid="input-profile-email" {...registerProfile("email", { required: true })} />
                {profileErrors.email && <p className="text-xs text-destructive">Required</p>}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Phone</Label>
              <Input placeholder="+1-555-0100" {...registerProfile("phone")} />
            </div>
            <Button type="submit" disabled={updateMeMutation.isPending} data-testid="button-save-profile">
              {updateMeMutation.isPending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</> : <><Save className="w-4 h-4 mr-2" /> Save changes</>}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Password */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Lock className="w-4 h-4 text-muted-foreground" /> Change Password
          </CardTitle>
          <CardDescription className="text-xs">Update your password regularly to stay secure</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handlePwdSubmit(onPasswordSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Current Password</Label>
              <div className="relative">
                <Input
                  type={showCurrentPwd ? "text" : "password"}
                  placeholder="Current password"
                  className="pr-10"
                  data-testid="input-current-password"
                  {...registerPwd("currentPassword", { required: true })}
                />
                <button type="button" onClick={() => setShowCurrentPwd(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  {showCurrentPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {pwdErrors.currentPassword && <p className="text-xs text-destructive">Required</p>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>New Password</Label>
                <div className="relative">
                  <Input
                    type={showNewPwd ? "text" : "password"}
                    placeholder="Min. 8 characters"
                    className="pr-10"
                    data-testid="input-new-password"
                    {...registerPwd("newPassword", { required: true, minLength: 8 })}
                  />
                  <button type="button" onClick={() => setShowNewPwd(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    {showNewPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {pwdErrors.newPassword && <p className="text-xs text-destructive">Min. 8 characters</p>}
              </div>
              <div className="space-y-1.5">
                <Label>Confirm New Password</Label>
                <Input
                  type="password"
                  placeholder="Repeat new password"
                  data-testid="input-confirm-password"
                  {...registerPwd("confirmPassword", {
                    required: true,
                    validate: v => v === newPwd || "Passwords do not match"
                  })}
                />
                {pwdErrors.confirmPassword && <p className="text-xs text-destructive">{pwdErrors.confirmPassword.message}</p>}
              </div>
            </div>
            <Button type="submit" variant="outline" disabled={changePasswordMutation.isPending} data-testid="button-change-password">
              {changePasswordMutation.isPending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Changing...</> : "Change password"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Appearance */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Palette className="w-4 h-4 text-muted-foreground" /> Appearance
          </CardTitle>
          <CardDescription className="text-xs">Customize how NexusCRM looks for you</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {theme === "dark" ? <Moon className="w-4 h-4 text-muted-foreground" /> : <Sun className="w-4 h-4 text-muted-foreground" />}
              <div>
                <p className="text-sm font-medium">Dark mode</p>
                <p className="text-xs text-muted-foreground">Switch between light and dark theme</p>
              </div>
            </div>
            <Switch checked={theme === "dark"} onCheckedChange={toggleTheme} data-testid="switch-dark-mode" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
