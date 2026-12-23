import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET() {
  const { data, error } = await supabase
    .from("mandi_rates")
    .select("rates, updated_at")
    .eq("id", 1)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Failed to load rates" }, { status: 500 });
  }

  return NextResponse.json(
    { rates: data.rates, updatedAt: data.updated_at },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: Request) {
  try {
    const { pin, rates } = await req.json();

    if (pin !== process.env.ADMIN_PIN) {
      return NextResponse.json({ error: "Invalid PIN" }, { status: 401 });
    }

    const updatedAt = new Date().toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

    const { error } = await supabase
      .from("mandi_rates")
      .update({ rates, updated_at: updatedAt })
      .eq("id", 1);

    if (error) {
      return NextResponse.json({ error: "Database update failed" }, { status: 500 });
    }

    return NextResponse.json({ success: true, updatedAt });
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
}
