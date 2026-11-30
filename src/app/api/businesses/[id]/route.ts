// update business settings
import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSupabase } from "@/lib/supabase";
import { isTrustedMutation, publicError } from "@/lib/security";

const schema = z.object({
  name: z.string().trim().min(2).max(80),
  welcomeMessage: z.string().trim().max(200).optional()
});

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!isTrustedMutation(request)) {
      return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403 });
    }

    const { id } = await params;
    const input = schema.parse(await request.json());
    const supabase = await getServerSupabase();
    const {
      data: { user }
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "You must be logged in." }, { status: 401 });

    // console.log("updating business", id, input);
    const { data: business, error } = await supabase
      .from("businesses")
      .update({
        name: input.name,
        welcome_message: input.welcomeMessage ?? undefined
      })
      .eq("id", id)
      .eq("owner_id", user.id)
      .select("id,name,slug,welcome_message")
      .single();

    if (error) throw new Error(error.message);
    return NextResponse.json({ business });
  } catch (error) {
    return NextResponse.json({ error: publicError(error, "Unable to update business settings.") }, { status: 400 });
  }
}
