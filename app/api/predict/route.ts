import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.DR_BACKEND_URL || "http://127.0.0.1:8000";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const alpha = req.nextUrl.searchParams.get("alpha") || "0.05";

    const upstream = await fetch(
      `${BACKEND_URL}/predict?alpha=${encodeURIComponent(alpha)}`,
      {
        method: "POST",
        body: formData,
      }
    );

    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to reach prediction backend";
    return NextResponse.json(
      { detail: `Backend unavailable: ${message}` },
      { status: 502 }
    );
  }
}
