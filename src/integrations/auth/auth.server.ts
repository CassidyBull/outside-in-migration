// Created by the Lovable Auth integration. Edit to tune SDK options; it is
// only re-created when deleted.
import { createAuthServer, type AuthServer } from "@lovable.dev/lovable-auth-js/server";

import { AUTH_SETUP } from "@/integrations/auth/setup";

let instance: AuthServer | null = null;

export function getAuth(): AuthServer {
  if (!instance) {
    instance = createAuthServer({
      setup: AUTH_SETUP,
      trustRequestOrigin: true,
      errorURL: "/admin",
      hooks: {
        session: {
          create: {
            // Grants a role from an unused invitation matching the signed-in email (e.g. the director's admin access).
            before: async ({ user }) => {
              const email = user.email?.toLowerCase();
              if (!email) return;
              const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
              const { data: invites, error } = await supabaseAdmin
                .from("invitations")
                .select("id, email, role")
                .is("used_at", null);
              if (error) {
                console.error("Could not read invitations", error);
                return;
              }
              for (const invite of invites.filter((i) => i.email.toLowerCase() === email)) {
                const { error: grantError } = await supabaseAdmin
                  .from("user_roles")
                  .upsert({ user_id: user.id, role: invite.role }, { onConflict: "user_id,role", ignoreDuplicates: true });
                if (grantError) {
                  console.error("Could not grant invited role", grantError);
                  continue;
                }
                await supabaseAdmin.from("invitations").update({ used_at: new Date().toISOString() }).eq("id", invite.id);
              }
            },
          },
        },
      },
    });
  }
  return instance;
}
