import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getServerSupabase } from "@/lib/supabase";
import BusinessSettingsForm from "./business-settings-form";

export const dynamic = "force-dynamic";

export default async function BusinessSettingsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await getServerSupabase();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: business } = await supabase
    .from("businesses")
    .select("id,name,slug,owner_id,welcome_message")
    .eq("id", id)
    .single();
  if (!business) notFound();
  if (business.owner_id !== user.id) notFound();

  return (
    <main className="page">
      <Link href="/dashboard">← Dashboard</Link>
      <div className="eyebrow">Business settings</div>
      <h1>{business.name}</h1>
      <div className="card" style={{ maxWidth: 620 }}>
        <BusinessSettingsForm
          businessId={business.id}
          name={business.name}
          slug={business.slug}
          welcomeMessage={business.welcome_message ?? ""}
        />
      </div>
    </main>
  );
}
