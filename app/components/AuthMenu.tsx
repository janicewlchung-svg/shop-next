"use client";

import { FormEvent, useEffect, useState } from "react";
import { collectCustomer } from "@/lib/supabase/collect-customer";
import { createClient } from "@/lib/supabase/client";

export default function AuthMenu() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const supabase = createClient();

    supabase.auth.getUser().then(({ data }) => {
      setUserEmail(data.user?.email ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user.email ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function handleAuth(mode: "login" | "register") {
    const supabase = createClient();
    const trimmedEmail = email.trim();

    if (!trimmedEmail || !password) {
      setMessage("Enter an email and a password.");
      return;
    }

    setPending(true);
    setMessage("");

    try {
      const result =
        mode === "login"
          ? await supabase.auth.signInWithPassword({
              email: trimmedEmail,
              password,
            })
          : await supabase.auth.signUp({
              email: trimmedEmail,
              password,
            });

      if (result.error) {
        setMessage(result.error.message);
        return;
      }

      const user = result.data.user ?? result.data.session?.user;
      if (!user) {
        setMessage("Check your email to finish signing in.");
        return;
      }

      const collected = await collectCustomer(user);
      setUserEmail(user.email ?? trimmedEmail);
      setPassword("");
      setOpen(false);
      setMessage(
        collected.ok
          ? ""
          : "Signed in, but the customer record could not be saved.",
      );
    } catch {
      setMessage("Could not reach the cafe database.");
    } finally {
      setPending(false);
    }
  }

  async function onLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await handleAuth("login");
  }

  async function onLogout() {
    const supabase = createClient();
    setPending(true);
    await supabase.auth.signOut();
    setUserEmail(null);
    setOpen(false);
    setPending(false);
  }

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        className="inline-flex h-10 w-auto items-center justify-center whitespace-nowrap rounded-full border border-white/12 bg-white/5 px-3 text-xs font-semibold text-white transition-colors hover:bg-white/10 sm:text-sm"
        aria-expanded={open}
        aria-controls="auth-panel"
        title={userEmail ?? "Login"}
        onClick={() => setOpen((current) => !current)}
      >
        {userEmail ? userEmail : "Login"}
      </button>

      {open ? (
        <div
          id="auth-panel"
          className="absolute right-0 z-40 mt-2 w-max min-w-[12rem] max-w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-white/12 bg-[#343e56] p-4 shadow-[0_18px_40px_rgba(16,22,36,0.28)]"
        >
          {userEmail ? (
            <div className="flex flex-col gap-3">
              <p className="break-all text-sm text-[#f4f1ea]">{userEmail}</p>
              <button
                type="button"
                className="btn-secondary w-full"
                onClick={onLogout}
                disabled={pending}
              >
                Log out
              </button>
            </div>
          ) : (
            <form className="flex flex-col gap-3" onSubmit={onLogin}>
              <label className="flex flex-col gap-1 text-sm text-[#c5c0b6]">
                Email
                <input
                  className="field"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </label>
              <label className="flex flex-col gap-1 text-sm text-[#c5c0b6]">
                Password
                <input
                  className="field"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </label>
              <button type="submit" className="btn w-full" disabled={pending}>
                Log in
              </button>
              <button
                type="button"
                className="btn-secondary w-full"
                onClick={() => handleAuth("register")}
                disabled={pending}
              >
                Register
              </button>
            </form>
          )}
          {message ? (
            <p className="mt-3 text-xs leading-5 text-[#ffb4b4]">{message}</p>
          ) : null}
        </div>
      ) : message ? (
        <p className="absolute right-0 mt-2 w-48 text-right text-[11px] text-[#ffb4b4]">
          {message}
        </p>
      ) : null}
    </div>
  );
}
