import type { User } from "@supabase/supabase-js";
import { createClient } from "./client";

export async function collectCustomer(user: User) {
  const supabase = createClient();
  const email = user.email ?? "";
  const fullName = email.split("@")[0] || "Moon Cafe guest";

  const existing = await supabase
    .from("customers")
    .select("id")
    .eq("email", email)
    .maybeSingle();

  if (existing.data?.id) {
    return { ok: true as const };
  }

  const withId = await supabase.from("customers").upsert(
    {
      id: user.id,
      email,
      full_name: fullName,
      status: "active",
    },
    { onConflict: "id" },
  );

  if (!withId.error) {
    return { ok: true as const };
  }

  const withoutId = await supabase.from("customers").insert({
    email,
    full_name: fullName,
    status: "active",
  });

  if (!withoutId.error) {
    return { ok: true as const };
  }

  return {
    ok: false as const,
    message: withoutId.error.message,
  };
}
