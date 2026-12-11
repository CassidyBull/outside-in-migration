import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { productsQuery, siteContentQuery } from "@/lib/products";
import { FlipLogo, Logo } from "@/components/store/brand";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const Route = createFileRoute("/admin")({
  validateSearch: z.object({ error: z.string().optional(), error_description: z.string().optional() }),
  loader: ({ context }) =>
    Promise.all([context.queryClient.ensureQueryData(productsQuery), context.queryClient.ensureQueryData(siteContentQuery)]),
  head: () => ({ meta: [{ title: "Admin | Scott Furniture" }, { name: "robots", content: "noindex" }, { name: "description", content: "Store administration." }, { property: "og:title", content: "Admin | Scott Furniture" }, { property: "og:description", content: "Store administration." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: AdminPage,
});

function Card({ children }: { children: React.ReactNode }) {
  return (
    <main className="container-wide grid min-h-[600px] place-items-center py-16">
      <div className="w-full max-w-md border border-sand bg-white p-8 shadow-sm"><Logo />{children}</div>
    </main>
  );
}

function AdminPage() {
  const router = useRouter();
  const search = Route.useSearch();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [signingIn, setSigningIn] = useState(false);
  const [signInError, setSignInError] = useState("");

  const { data: session, isLoading: sessionLoading } = useQuery({
    queryKey: ["admin_session"],
    queryFn: async () => {
      const { data } = await supabase.auth.getSession();
      return data.session;
    },
  });
  const userId = session?.user.id;
  const role = useQuery({
    queryKey: ["is_admin", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase.from("user_roles").select("role").eq("role", "admin").maybeSingle();
      if (error) throw new Error(error.message);
      return !!data;
    },
  });

  const signIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setSigningIn(true);
    setSignInError("");
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setSigningIn(false);
    if (error) {
      setSignInError(error.message);
      return;
    }
    await router.invalidate();
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    await router.invalidate();
  };

  if (sessionLoading) {
    return (
      <Card>
        <div className="mt-10 flex items-center gap-3 text-sm text-clay"><FlipLogo className="h-10 w-10 rounded-full border border-gold" />Loading…</div>
      </Card>
    );
  }

  if (!session) {
    return (
      <Card>
        <h1 className="mt-10 font-display text-3xl">Admin dashboard</h1>
        <p className="mt-2 text-sm text-clay">Sign in with the director's email to manage your Scott Furniture store.</p>
        {(signInError || search.error) && <p className="mt-4 text-sm text-destructive">{signInError || `Sign-in did not complete.${search.error_description ? ` ${search.error_description}` : ""}`}</p>}
        <form onSubmit={(e) => void signIn(e)} className="mt-8 space-y-4">
          <input
            type="email"
            required
            placeholder="Email"
            aria-label="Email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-sand-strong bg-white px-4 py-3 text-sm outline-hidden focus:border-bronze"
          />
          <input
            type="password"
            required
            placeholder="Password"
            aria-label="Password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-sand-strong bg-white px-4 py-3 text-sm outline-hidden focus:border-bronze"
          />
          <button disabled={signingIn} type="submit" className="w-full bg-walnut py-4 text-sm font-bold text-white disabled:opacity-60">
            {signingIn ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </Card>
    );
  }

  if (role.isPending) return <Card><div className="mt-10 flex items-center gap-3 text-sm text-clay"><FlipLogo className="h-10 w-10 rounded-full border border-gold" />Checking access…</div></Card>;

  if (!role.data) {
    return (
      <Card>
        <h1 className="mt-10 font-display text-3xl">No admin access</h1>
        <p className="mt-2 text-sm text-clay">You're signed in as {session.user.email ?? "this account"}, which isn't a store admin.</p>
        <div className="mt-8 flex gap-3">
          <button type="button" onClick={() => void signOut()} className="flex-1 bg-walnut py-3 text-sm font-bold text-white">Sign out</button>
        </div>
      </Card>
    );
  }

  return <AdminDashboard onSignOut={() => void signOut()} />;
}
