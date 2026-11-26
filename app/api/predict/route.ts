import { NextRequest, NextResponse } from "next/server";

const RAW_BACKEND_URL =
  process.env.DR_BACKEND_URL || "http://127.0.0.1:8000";
const BACKEND_URL = RAW_BACKEND_URL.replace(/\/+$/, "");

export async function POST(req: NextRequest) {
  if (!process.env.DR_BACKEND_URL && process.env.VERCEL) {
    return NextResponse.json(
      {
        detail:
          "DR_BACKEND_URL environment variable is not set in Vercel Project Settings.",
      },
      { status: 500 }
    );
  }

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

    const rawText = await upstream.text();
    try {
      const data = JSON.parse(rawText);
      return NextResponse.json(data, { status: upstream.status });
    } catch {
      return NextResponse.json(
        {
          detail: `Backend returned non-JSON response (HTTP ${upstream.status}). If hosted on Render Free tier, the service may be waking up or out of memory.`,
        },
        { status: 502 }
      );
    }
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to reach prediction backend";
    return NextResponse.json(
      { detail: `Backend unavailable: ${message}` },
      { status: 502 }
    );
  }
}
