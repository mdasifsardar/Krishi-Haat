import { NextResponse } from "next/server";

// Keep the browser on the Next.js origin and forward the auth cookie to Express,
// which owns the Stripe Checkout session creation logic.
const getApiBase = () => {
  const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
  return base.endsWith("/api/v1") ? base : `${base}/api/v1`;
};

export async function POST(request) {
  try {
    const body = await request.text();
    const response = await fetch(`${getApiBase()}/payments/checkout-session`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        cookie: request.headers.get("cookie") || "",
        origin: request.headers.get("origin") || new URL(request.url).origin,
      },
      body,
      cache: "no-store",
    });

    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      return NextResponse.json(
        { message: result.message || "Could not start Stripe checkout." },
        { status: response.status },
      );
    }

    return NextResponse.json({ url: result.url });
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "Could not start Stripe checkout." },
      { status: 500 },
    );
  }
}
