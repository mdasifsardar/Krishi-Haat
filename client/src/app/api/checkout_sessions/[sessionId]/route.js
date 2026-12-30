import { NextResponse } from "next/server";

const getApiBase = () => {
  const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
  return base.endsWith("/api/v1") ? base : `${base}/api/v1`;
};

// Verify a Stripe Checkout session through the Express payment module.
export async function GET(request, { params }) {
  try {
    const { sessionId } = await params;

    const response = await fetch(`${getApiBase()}/payments/confirm`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        cookie: request.headers.get("cookie") || "",
      },
      body: JSON.stringify({ sessionId }),
      cache: "no-store",
    });

    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      return NextResponse.json(
        { message: result.message || "Could not verify payment." },
        { status: response.status },
      );
    }

    return NextResponse.json({
      payment: result.payment,
      checkoutSession: result.checkoutSession,
    });
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "Could not verify payment." },
      { status: 500 },
    );
  }
}
