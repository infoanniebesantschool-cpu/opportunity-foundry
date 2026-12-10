import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type AdminRoleOption = "admin" | "editor" | "none";

export type AdminUserRecord = {
  id: string;
  email: string;
  role: AdminRoleOption;
  emailConfirmed: boolean;
  createdAt: string;
  lastSignInAt: string | null;
};

async function getAdminContext(callerUserId: string) {
  if (!process.env["SUPABASE_URL"] || !process.env["SUPABASE_SERVICE_ROLE_KEY"]) {
    throw new Error(
      "Server admin key (SUPABASE_SERVICE_ROLE_KEY) is not configured in this environment.",
    );
  }

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: roleRows, error } = await supabaseAdmin
    .from("user_roles")
    .select("role")
    .eq("user_id", callerUserId);

  if (error) throw new Error(error.message);
  const isAdmin = (roleRows ?? []).some((r) => r.role === "admin");
  if (!isAdmin) {
    throw new Error("Forbidden: only administrators can manage user access.");
  }

  return supabaseAdmin;
}

/**
 * Grants administrator rights to the signed-in user, but only while no
 * administrator exists yet. Used once, to bootstrap the first staff account.
 */
export const claimFirstAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { count, error: countError } = await supabaseAdmin
      .from("user_roles")
      .select("id", { count: "exact", head: true })
      .eq("role", "admin");
    if (countError) throw new Error(countError.message);
    if ((count ?? 0) > 0) throw new Error("An administrator already exists.");

    const { error } = await supabaseAdmin
      .from("user_roles")
      .insert({ user_id: context.userId, role: "admin" });
    if (error) throw new Error(error.message);

    return { ok: true };
  });

/**
 * Lists all Supabase Auth users merged with their `public.user_roles` access level.
 */
export const listAdminUsers = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<{ serviceRoleAvailable: boolean; users: AdminUserRecord[] }> => {
    if (!process.env["SUPABASE_URL"] || !process.env["SUPABASE_SERVICE_ROLE_KEY"]) {
      return { serviceRoleAvailable: false, users: [] };
    }

    const supabaseAdmin = await getAdminContext(context.userId);

    const [usersRes, rolesRes] = await Promise.all([
      supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 200 }),
      supabaseAdmin.from("user_roles").select("user_id, role"),
    ]);

    if (usersRes.error) throw new Error(usersRes.error.message);
    if (rolesRes.error) throw new Error(rolesRes.error.message);

    const roleByUser = new Map<string, AdminRoleOption>();
    for (const row of rolesRes.data ?? []) {
      const existing = roleByUser.get(row.user_id);
      if (row.role === "admin" || !existing) {
        roleByUser.set(row.user_id, row.role);
      }
    }

    const users: AdminUserRecord[] = (usersRes.data.users ?? [])
      .map((u) => ({
        id: u.id,
        email: u.email ?? "(no email)",
        role: roleByUser.get(u.id) ?? "none",
        emailConfirmed: Boolean(u.email_confirmed_at),
        createdAt: u.created_at,
        lastSignInAt: u.last_sign_in_at ?? null,
      }))
      .sort((a, b) => a.email.localeCompare(b.email));

    return { serviceRoleAvailable: true, users };
  });

const createAdminUserSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  role: z.enum(["admin", "editor"]),
  emailConfirm: z.boolean().default(true),
});

/**
 * Creates a new Supabase Auth user (auto-confirmed by default) and assigns their CMS role.
 */
export const createAdminUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: unknown) => createAdminUserSchema.parse(data))
  .handler(async ({ context, data }): Promise<AdminUserRecord> => {
    const supabaseAdmin = await getAdminContext(context.userId);

    const { data: created, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email: data.email,
      password: data.password,
      email_confirm: data.emailConfirm,
    });

    if (createError || !created.user) {
      throw new Error(createError?.message || "Could not create user.");
    }

    const { error: roleError } = await supabaseAdmin.from("user_roles").insert({
      user_id: created.user.id,
      role: data.role,
    });

    if (roleError) {
      await supabaseAdmin.auth.admin.deleteUser(created.user.id);
      throw new Error(roleError.message);
    }

    return {
      id: created.user.id,
      email: created.user.email ?? data.email,
      role: data.role,
      emailConfirmed: Boolean(created.user.email_confirmed_at),
      createdAt: created.user.created_at,
      lastSignInAt: created.user.last_sign_in_at ?? null,
    };
  });

const updateAdminUserRoleSchema = z.object({
  targetUserId: z.string().uuid("Invalid user ID."),
  role: z.enum(["admin", "editor", "none"]),
});

/**
 * Updates or revokes a user's `admin` / `editor` access in `public.user_roles`.
 */
export const updateAdminUserRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: unknown) => updateAdminUserRoleSchema.parse(data))
  .handler(async ({ context, data }) => {
    const supabaseAdmin = await getAdminContext(context.userId);

    if (data.targetUserId === context.userId && data.role !== "admin") {
      throw new Error("You cannot remove your own administrator role while signed in.");
    }

    const { error: deleteError } = await supabaseAdmin
      .from("user_roles")
      .delete()
      .eq("user_id", data.targetUserId);
    if (deleteError) throw new Error(deleteError.message);

    if (data.role !== "none") {
      const { error: insertError } = await supabaseAdmin.from("user_roles").insert({
        user_id: data.targetUserId,
        role: data.role,
      });
      if (insertError) throw new Error(insertError.message);
    }

    return { ok: true };
  });

const updateAdminUserAuthSchema = z.object({
  targetUserId: z.string().uuid("Invalid user ID."),
  password: z.string().min(8, "Password must be at least 8 characters.").optional(),
  emailConfirm: z.boolean().optional(),
});

/**
 * Resets a user's password or confirms their email from the Admin Panel.
 */
export const updateAdminUserAuth = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: unknown) => updateAdminUserAuthSchema.parse(data))
  .handler(async ({ context, data }) => {
    const supabaseAdmin = await getAdminContext(context.userId);

    const payload: { password?: string; email_confirm?: boolean } = {};
    if (data.password) payload.password = data.password;
    if (data.emailConfirm !== undefined) payload.email_confirm = data.emailConfirm;

    const { error } = await supabaseAdmin.auth.admin.updateUserById(data.targetUserId, payload);
    if (error) throw new Error(error.message);

    return { ok: true };
  });

const deleteAdminUserSchema = z.object({
  targetUserId: z.string().uuid("Invalid user ID."),
});

/**
 * Deletes a user account from Supabase Auth and removes their CMS roles.
 */
export const deleteAdminUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: unknown) => deleteAdminUserSchema.parse(data))
  .handler(async ({ context, data }) => {
    const supabaseAdmin = await getAdminContext(context.userId);

    if (data.targetUserId === context.userId) {
      throw new Error("You cannot delete your own account while signed in.");
    }

    await supabaseAdmin.from("user_roles").delete().eq("user_id", data.targetUserId);
    const { error } = await supabaseAdmin.auth.admin.deleteUser(data.targetUserId);
    if (error) throw new Error(error.message);

    return { ok: true };
  });
