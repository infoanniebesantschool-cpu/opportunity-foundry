import { createFileRoute } from "@tanstack/react-router";
import { syncNewBlogspotPostsServer } from "@/lib/blogspot-sync.server";

async function handleSync(request: Request): Promise<Response> {
  const cronSecret = process.env["CRON_SECRET"];
  const authHeader = request.headers.get("authorization");
  const isAuthorizedCron = Boolean(cronSecret && authHeader === `Bearer ${cronSecret}`);

  const result = await syncNewBlogspotPostsServer({ force: isAuthorizedCron });
  const status = result.error ? 502 : 200;

  return new Response(
    JSON.stringify({
      ok: !result.error,
      checked: result.checked,
      addedCount: result.addedCount,
      addedSlugs: result.addedSlugs,
      serviceRoleAvailable: result.serviceRoleAvailable,
      lastCheckedAt: result.syncState.lastCheckedAt,
      lastSyncedAt: result.syncState.lastSyncedAt,
      ...(result.error ? { error: result.error } : {}),
    }),
    {
      status,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store",
      },
    },
  );
}

export const Route = createFileRoute("/api/blogspot/sync")({
  server: {
    handlers: {
      GET: async ({ request }) => handleSync(request),
      POST: async ({ request }) => handleSync(request),
    },
  },
});
