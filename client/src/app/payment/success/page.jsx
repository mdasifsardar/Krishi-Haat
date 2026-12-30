import { redirect } from "next/navigation";

// Alias route so /payment/success works as well as the existing /success page.
export default async function PaymentSuccessPage({ searchParams }) {
  const params = await searchParams;
  const query = new URLSearchParams();
  if (params?.session_id) query.set("session_id", String(params.session_id));
  const suffix = query.toString() ? `?${query.toString()}` : "";
  redirect(`/success${suffix}`);
}
