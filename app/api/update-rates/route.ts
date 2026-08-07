import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { pin, rates } = await request.json();

    // Verify PIN against server environment variable or fallback '58b'
    const correctPin = process.env.ADMIN_PIN || "58b";

    if (pin !== correctPin) {
      return NextResponse.json({ error: "Invalid Access PIN" }, { status: 401 });
    }

    const updatedDate = new Date().toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

    // Optionally save to Upstash Redis or KV here if configured
    // await redis.set("chawla_mandi_rates", JSON.stringify(rates));
    // await redis.set("chawla_mandi_time", updatedDate);

    return NextResponse.json({
      success: true,
      rates,
      updatedAt: updatedDate,
    });
  } catch (err) {
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}

export async function GET() {
  // Fetch latest rates for public visitors
  // const rates = await redis.get("chawla_mandi_rates");
  // const updatedAt = await redis.get("chawla_mandi_time");

  return NextResponse.json({
    success: true,
  });
}