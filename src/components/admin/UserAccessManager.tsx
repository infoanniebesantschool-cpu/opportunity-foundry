import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  KeyRound,
  Loader2,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import {
  createAdminUser,
  deleteAdminUser,
  listAdminUsers,
  updateAdminUserAuth,
  updateAdminUserRole,
  type AdminRoleOption,
  type AdminUserRecord,
} from "@/lib/cms-admin.functions";

type FallbackRoleRow = {
  id: string;
  user_id: string;
  role: "admin" | "editor";
  created_at: string;
};

function formatDate(iso: string | null): string {
  if (!iso) return "Never";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function UserAccessManager({
  currentUserId,
  isAdmin,
}: {
  currentUserId: string;
  isAdmin: boolean;
}) {
  const [loading, setLoading] = useState(true);
  const [serviceRoleAvailable, setServiceRoleAvailable] = useState<boolean>(true);
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [fallbackRoles, setFallbackRoles] = useState<FallbackRoleRow[]>([]);

  // Create user form
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState<"admin" | "editor">("editor");
  const [autoConfirm, setAutoConfirm] = useState(true);
  const [creating, setCreating] = useState(false);

  // Fallback direct role grant (when service role key is absent in local dev)
  const [grantUserId, setGrantUserId] = useState("");
  const [grantRole, setGrantRole] = useState<"admin" | "editor">("editor");
  const [granting, setGranting] = useState(false);

  // Inline password reset
  const [passwordTargetId, setPasswordTargetId] = useState<string | null>(null);
  const [resetPasswordValue, setResetPasswordValue] = useState("");
  const [busyUserId, setBusyUserId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await listAdminUsers();
      setServiceRoleAvailable(res.serviceRoleAvailable);
      if (res.serviceRoleAvailable) {
        setUsers(res.users);
      } else {
        const { data, error } = await supabase
          .from("user_roles")
          .select("id, user_id, role, created_at")
          .order("created_at", { ascending: false });
        if (error) throw new Error(error.message);
        setFallbackRoles((data as FallbackRoleRow[]) ?? []);
      }
    } catch (err) {
      setServiceRoleAvailable(false);
      const { data } = await supabase
        .from("user_roles")
        .select("id, user_id, role, created_at")
        .order("created_at", { ascending: false });
      setFallbackRoles((data as FallbackRoleRow[]) ?? []);
      toast.error(err instanceof Error ? err.message : "Could not load users.");
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    void load();
  }, [load]);

  if (!isAdmin) {
    return (
      <div className="rounded-xl border border-border bg-card p-6 shadow-soft">
        <div className="flex items-start gap-3">
          <ShieldAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-gold" />
          <div>
            <h2 className="font-display text-xl text-foreground">Administrator access required</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Your account has <code className="rounded bg-muted px-1.5 py-0.5 text-xs">editor</code> access. Only
              accounts with the <code className="rounded bg-muted px-1.5 py-0.5 text-xs">admin</code> role can create
              users or modify staff permissions.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const created = await createAdminUser({
        data: {
          email: newEmail.trim(),
          password: newPassword,
          role: newRole,
          emailConfirm: autoConfirm,
        },
      });
      toast.success(`User ${created.email} created with ${created.role} access.`);
      setNewEmail("");
      setNewPassword("");
      setNewRole("editor");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create user.");
    } finally {
      setCreating(false);
    }
  };

  const handleRoleChange = async (userId: string, role: AdminRoleOption) => {
    setBusyUserId(userId);
    try {
      await updateAdminUserRole({ data: { targetUserId: userId, role } });
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role } : u)));
      toast.success(role === "none" ? "Editing access revoked." : `Role updated to ${role}.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update role.");
    } finally {
      setBusyUserId(null);
    }
  };

  const handleConfirmEmail = async (userId: string) => {
    setBusyUserId(userId);
    try {
      await updateAdminUserAuth({ data: { targetUserId: userId, emailConfirm: true } });
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, emailConfirmed: true } : u)),
      );
      toast.success("Email confirmed. User can now sign in.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not confirm email.");
    } finally {
      setBusyUserId(null);
    }
  };

  const handleResetPassword = async (userId: string) => {
    if (resetPasswordValue.length < 8) {
      toast.error("New password must be at least 8 characters.");
      return;
    }
    setBusyUserId(userId);
    try {
      await updateAdminUserAuth({
        data: { targetUserId: userId, password: resetPasswordValue },
      });
      toast.success("Password updated.");
      setPasswordTargetId(null);
      setResetPasswordValue("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update password.");
    } finally {
      setBusyUserId(null);
    }
  };

  const handleDeleteUser = async (user: AdminUserRecord) => {
    if (!window.confirm(`Delete account "${user.email}" permanently?`)) return;
    setBusyUserId(user.id);
    try {
      await deleteAdminUser({ data: { targetUserId: user.id } });
      setUsers((prev) => prev.filter((u) => u.id !== user.id));
      toast.success(`Deleted ${user.email}.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete user.");
    } finally {
      setBusyUserId(null);
    }
  };

  const handleFallbackGrant = async (e: React.FormEvent) => {
    e.preventDefault();
    const uid = grantUserId.trim();
    if (!uid) return;
    setGranting(true);
    try {
      await supabase.from("user_roles").delete().eq("user_id", uid);
      const { error } = await supabase.from("user_roles").insert({ user_id: uid, role: grantRole });
      if (error) throw error;
      toast.success(`Assigned ${grantRole} role to ${uid}.`);
      setGrantUserId("");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not assign role.");
    } finally {
      setGranting(false);
    }
  };

  const handleFallbackRevoke = async (row: FallbackRoleRow) => {
    if (row.user_id === currentUserId) {
      toast.error("You cannot remove your own admin access while signed in.");
      return;
    }
    if (!window.confirm(`Revoke ${row.role} access for ${row.user_id}?`)) return;
    const { error } = await supabase.from("user_roles").delete().eq("id", row.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    setFallbackRoles((prev) => prev.filter((r) => r.id !== row.id));
    toast.success("Access revoked.");
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl text-foreground">Users &amp; Access Management</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Create new staff accounts, assign <code className="rounded bg-muted px-1 text-xs">admin</code> or{" "}
            <code className="rounded bg-muted px-1 text-xs">editor</code> roles, reset passwords, or revoke access.
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={() => void load()} disabled={loading}>
          <RefreshCw aria-hidden="true" className={loading ? "animate-spin" : ""} />
          Refresh
        </Button>
      </div>

      {serviceRoleAvailable ? (
        <>
          {/* Create New User */}
          <form
            onSubmit={handleCreateUser}
            className="space-y-5 rounded-xl border border-border bg-card p-6 shadow-soft"
          >
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <UserPlus aria-hidden="true" className="size-5 text-primary" />
              <h3 className="font-display text-lg text-foreground">Create New Staff / Admin Account</h3>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="new-user-email">Email address</Label>
                <Input
                  id="new-user-email"
                  type="email"
                  required
                  placeholder="staff@anniebesantschool.in"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="new-user-password">Password (min 8 chars)</Label>
                <Input
                  id="new-user-password"
                  type="password"
                  required
                  minLength={8}
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="new-user-role">Access level</Label>
                <select
                  id="new-user-role"
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as "admin" | "editor")}
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="editor">Editor (Edit content, blog &amp; media)</option>
                  <option value="admin">Admin (Full access + manage users)</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
              <div className="flex items-center gap-2.5">
                <Switch
                  id="new-user-autoconfirm"
                  checked={autoConfirm}
                  onCheckedChange={setAutoConfirm}
                />
                <Label htmlFor="new-user-autoconfirm" className="cursor-pointer text-sm">
                  Auto-confirm email (user can sign in immediately)
                </Label>
              </div>

              <Button type="submit" disabled={creating}>
                {creating ? (
                  <Loader2 aria-hidden="true" className="animate-spin" />
                ) : (
                  <UserPlus aria-hidden="true" />
                )}
                {creating ? "Creating…" : "Create User"}
              </Button>
            </div>
          </form>

          {/* Users List */}
          <div className="space-y-3">
            <h3 className="font-display text-lg text-foreground">
              Registered Accounts ({users.length})
            </h3>
            <ul className="divide-y divide-border rounded-xl border border-border bg-card shadow-soft">
              {loading ? (
                <li className="p-6 text-sm text-muted-foreground">Loading accounts…</li>
              ) : users.length === 0 ? (
                <li className="p-6 text-sm text-muted-foreground">No accounts found.</li>
              ) : (
                users.map((u) => {
                  const isSelf = u.id === currentUserId;
                  const isBusy = busyUserId === u.id;
                  const resetting = passwordTargetId === u.id;

                  return (
                    <li key={u.id} className="space-y-3 p-5">
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate font-medium text-foreground">{u.email}</p>
                            {isSelf ? <Badge variant="outline">You</Badge> : null}
                            <Badge
                              variant={
                                u.role === "admin"
                                  ? "default"
                                  : u.role === "editor"
                                    ? "secondary"
                                    : "destructive"
                              }
                            >
                              {u.role === "none" ? "No CMS access" : u.role}
                            </Badge>
                            {u.emailConfirmed ? (
                              <span className="inline-flex items-center gap-1 text-xs text-leaf">
                                <CheckCircle2 aria-hidden="true" className="size-3.5" />
                                Confirmed
                              </span>
                            ) : (
                              <Badge variant="outline" className="text-amber-700">
                                Unconfirmed
                              </Badge>
                            )}
                          </div>
                          <p className="mt-1 text-xs text-muted-foreground">
                            ID: <code className="font-mono">{u.id}</code> · Created{" "}
                            {formatDate(u.createdAt)} · Last sign-in: {formatDate(u.lastSignInAt)}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            aria-label={`Role for ${u.email}`}
                            disabled={isBusy || isSelf}
                            value={u.role}
                            onChange={(e) =>
                              void handleRoleChange(u.id, e.target.value as AdminRoleOption)
                            }
                            className="h-9 rounded-md border border-input bg-background px-2.5 text-xs font-medium disabled:opacity-60"
                          >
                            <option value="admin">Admin</option>
                            <option value="editor">Editor</option>
                            <option value="none">No CMS access</option>
                          </select>

                          {!u.emailConfirmed ? (
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={isBusy}
                              onClick={() => void handleConfirmEmail(u.id)}
                            >
                              Confirm email
                            </Button>
                          ) : null}

                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isBusy}
                            onClick={() => {
                              setPasswordTargetId(resetting ? null : u.id);
                              setResetPasswordValue("");
                            }}
                          >
                            <KeyRound aria-hidden="true" className="size-3.5" />
                            Set password
                          </Button>

                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-destructive hover:text-destructive"
                            aria-label={`Delete ${u.email}`}
                            disabled={isBusy || isSelf}
                            onClick={() => void handleDeleteUser(u)}
                          >
                            <Trash2 aria-hidden="true" className="size-4" />
                          </Button>
                        </div>
                      </div>

                      {resetting ? (
                        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-muted/30 p-3">
                          <Input
                            type="password"
                            minLength={8}
                            placeholder="New password (min 8 characters)"
                            className="h-9 max-w-xs text-sm"
                            value={resetPasswordValue}
                            onChange={(e) => setResetPasswordValue(e.target.value)}
                          />
                          <Button
                            size="sm"
                            disabled={isBusy}
                            onClick={() => void handleResetPassword(u.id)}
                          >
                            Save password
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setPasswordTargetId(null);
                              setResetPasswordValue("");
                            }}
                          >
                            Cancel
                          </Button>
                        </div>
                      ) : null}
                    </li>
                  );
                })
              )}
            </ul>
          </div>
        </>
      ) : (
        /* Fallback mode when SUPABASE_SERVICE_ROLE_KEY is absent locally */
        <div className="space-y-6">
          <div className="rounded-lg border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
            <p className="font-semibold text-foreground">
              Server key (<code>SUPABASE_SERVICE_ROLE_KEY</code>) is not configured in this environment.
            </p>
            <p className="mt-1">
              Creating new Supabase Auth accounts and resetting passwords from `/admin` requires{" "}
              <code>SUPABASE_SERVICE_ROLE_KEY</code> on the server. You can still assign or revoke{" "}
              <code>admin</code> / <code>editor</code> roles for existing Supabase User UUIDs below.
            </p>
          </div>

          <form
            onSubmit={handleFallbackGrant}
            className="grid gap-4 rounded-xl border border-border bg-card p-6 shadow-soft sm:grid-cols-[1fr_180px_auto] sm:items-end"
          >
            <div className="space-y-2">
              <Label htmlFor="grant-uid">Supabase Auth User UUID</Label>
              <Input
                id="grant-uid"
                required
                placeholder="00000000-0000-0000-0000-000000000000"
                value={grantUserId}
                onChange={(e) => setGrantUserId(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="grant-role">Role</Label>
              <select
                id="grant-role"
                value={grantRole}
                onChange={(e) => setGrantRole(e.target.value as "admin" | "editor")}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="editor">Editor</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <Button type="submit" disabled={granting}>
              <ShieldCheck aria-hidden="true" />
              {granting ? "Saving…" : "Assign Role"}
            </Button>
          </form>

          <ul className="divide-y divide-border rounded-xl border border-border bg-card shadow-soft">
            {fallbackRoles.map((row) => (
              <li
                key={row.id}
                className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm"
              >
                <div>
                  <p className="font-mono text-xs text-foreground">{row.user_id}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Role: <strong className="text-foreground">{row.role}</strong> · Added{" "}
                    {formatDate(row.created_at)}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-destructive hover:text-destructive"
                  disabled={row.user_id === currentUserId}
                  onClick={() => void handleFallbackRevoke(row)}
                >
                  <Trash2 aria-hidden="true" className="size-4" />
                  Revoke
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
