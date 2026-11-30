import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getServerSupabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

function minutesBetween(start: string, end: string | null) {
  if (!end) return null;
  return Math.max(0, (Date.parse(end) - Date.parse(start)) / 60_000);
}

const STATUS_LABEL: Record<string, string> = {
  SERVED: "✅ Served",
  NO_SHOW: "⚠️ No-show",
  CANCELLED: "✖ Cancelled",
  WAITING: "⏳ Waiting",
  CALLED: "📢 Called",
  READY: "🟢 Ready"
};

export default async function QueueHistoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await getServerSupabase();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: queue } = await supabase.from("queues").select("id,name").eq("id", id).single();
  if (!queue) notFound();

  const { data: tickets, error } = await supabase
    .from("tickets")
    .select("id,token,customer_name,party_size,status,joined_at,called_at,completed_at")
    .eq("queue_id", id)
    .in("status", ["SERVED", "NO_SHOW", "CANCELLED"])
    .order("completed_at", { ascending: false })
    .limit(200);
  if (error) throw new Error("Unable to load queue history.");

  const rows = tickets ?? [];

  return (
    <main className="page">
      <Link href={`/dashboard/queues/${id}`}>← Queue control</Link>
      <div className="eyebrow">Completed tickets</div>
      <h1>{queue.name} — History</h1>
      <Link className="button secondary" href={`/dashboard/queues/${id}/analytics`} style={{ marginBottom: 24, display: "inline-flex" }}>
        View analytics
      </Link>
      {rows.length === 0 ? (
        <div className="card">
          <p className="muted">No completed tickets yet. Serve a few customers first.</p>
        </div>
      ) : (
        <div className="card">
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.92rem" }}>
            <thead>
              <tr style={{ borderBottom: "2px solid var(--line)", textAlign: "left" }}>
                <th style={{ padding: "10px 8px" }}>Token</th>
                <th style={{ padding: "10px 8px" }}>Name</th>
                <th style={{ padding: "10px 8px" }}>Party</th>
                <th style={{ padding: "10px 8px" }}>Status</th>
                <th style={{ padding: "10px 8px" }}>Joined</th>
                <th style={{ padding: "10px 8px" }}>Wait time</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((ticket) => {
                const wait = minutesBetween(ticket.joined_at, ticket.called_at);
                return (
                  <tr key={ticket.id} style={{ borderBottom: "1px solid var(--line)" }}>
                    <td style={{ padding: "10px 8px", fontWeight: 700 }}>{ticket.token}</td>
                    <td style={{ padding: "10px 8px" }}>{ticket.customer_name}</td>
                    <td style={{ padding: "10px 8px" }}>{ticket.party_size}</td>
                    <td style={{ padding: "10px 8px" }}>{STATUS_LABEL[ticket.status] ?? ticket.status}</td>
                    <td style={{ padding: "10px 8px" }} className="muted">
                      {new Date(ticket.joined_at).toLocaleString()}
                    </td>
                    <td style={{ padding: "10px 8px" }} className="muted">
                      {wait === null ? "—" : `${Math.round(wait * 10) / 10} min`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {rows.length >= 200 && <p className="muted" style={{ marginTop: 12 }}>Showing most recent 200 tickets.</p>}
        </div>
      )}
    </main>
  );
}
