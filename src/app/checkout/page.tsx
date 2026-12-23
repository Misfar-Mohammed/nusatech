import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CheckoutClient } from "@/components/CheckoutClient";
import type { SavedAddress } from "@/types/database";

export default async function CheckoutPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/checkout");
  }

  const [{ data: profile }, { data: addresses }] = await Promise.all([
    supabase.from("profiles").select("full_name, phone").eq("id", user.id).maybeSingle(),
    supabase
      .from("saved_addresses")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  return (
    <CheckoutClient
      initialName={profile?.full_name || ""}
      initialPhone={profile?.phone || ""}
      savedAddresses={(addresses as SavedAddress[]) ?? []}
    />
  );
}
