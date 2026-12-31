import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { CheckCircle2, PackageSearch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getAuth } from "@/lib/auth";
import { formatTaka } from "@/components/dashboard/admin/shared";

const getApiBase = () => {
  const base = process.env.NEXT_PUBLIC_API_URL;
  return base.endsWith("/api/v1") ? base : `${base}/api/v1`;
};

export const metadata = {
  title: "Payment Success | KrishiHaat",
  description: "Your KrishiHaat pre-order payment confirmation.",
};

export default async function Success({ searchParams }) {
  // 1. Only a logged-in buyer can view this payment confirmation.
  const requestHeaders = await headers();
  const auth = await getAuth();
  const session = await auth.api.getSession({ headers: requestHeaders });

  if (!session?.user) {
    redirect("/login");
  }
  if (session.user.role !== "user") {
    redirect("/");
  }

  // 2. Read session_id from the URL (?session_id=cs_test_...).
  const { session_id } = await searchParams;

  // 3. Ask the Express payment module to verify Stripe and update MongoDB.
  let result = null;
  let errorMessage = "";

  if (session_id) {
    try {
      const { token } = await auth.api.getToken({ headers: requestHeaders });
      const confirmResponse = await fetch(`${getApiBase()}/payments/confirm`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ sessionId: String(session_id) }),
        cache: "no-store",
      });
      const confirmData = await confirmResponse.json().catch(() => ({}));
      if (!confirmResponse.ok) {
        errorMessage =
          confirmData.message || "Could not verify this payment session.";
      } else {
        result = confirmData;
      }
    } catch (error) {
      errorMessage = error.message || "Could not verify this payment session.";
    }
  } else {
    errorMessage = "Please provide a valid session_id (`cs_test_...`).";
  }

  // If checkout was never completed (still open on Stripe), go to payment history.
  if (result?.checkoutSession?.status === "open") {
    redirect("/dashboard/user/payments");
  }

  const isPaid = result?.payment?.status === "Paid";
  const customerEmail =
    result?.checkoutSession?.customer_details?.email ||
    result?.payment?.buyerEmail ||
    session.user.email;

  const productName =
    result?.checkoutSession?.line_items?.data?.[0]?.description ||
    result?.payment?.batchTitle ||
    "Harvest pre-order";
  const reference = result?.payment?.paymentIntentId || session_id || "—";
  const amount = result?.payment?.amount || 0;

  return (
    <section id="success" className="bg-[#F7F9F5] py-12 sm:py-20">
      <div className="mx-auto flex max-w-7xl justify-center px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-xl rounded-3xl border border-[#E2E8DF] bg-white p-6 text-center shadow-sm sm:p-10">
          {isPaid ? (
            <>
              <span className="mx-auto grid size-16 place-items-center rounded-full bg-[#EAF4E8] text-[#245B3A]">
                <CheckCircle2 size={34} />
              </span>
              <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-[#4D8B57]">
                Stripe payment completed
              </p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#26332B]">
                Payment successful!
              </h1>
              <p className="mt-4 text-sm leading-6 text-[#68736A]">
                We appreciate your business! A confirmation email will be sent
                to{" "}
                <span className="font-medium text-[#354239]">
                  {customerEmail}
                </span>
                . Your pre-order has been marked as paid.
              </p>

              <div className="mt-8 rounded-2xl border border-[#E9EDE7] bg-[#FAFBF9] p-5 text-left text-sm">
                <div className="flex items-start justify-between gap-4 border-b border-[#EEF1EC] pb-3">
                  <span className="text-[#68736A]">Order batch</span>
                  <span className="text-right font-semibold text-[#26332B]">
                    {productName}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4 border-b border-[#EEF1EC] py-3">
                  <span className="text-[#68736A]">Amount paid</span>
                  <span className="font-bold text-[#245B3A]">
                    {formatTaka(amount)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4 border-b border-[#EEF1EC] py-3">
                  <span className="text-[#68736A]">Payment method</span>
                  <span className="font-medium text-[#354239]">Stripe</span>
                </div>
                <div className="flex items-center justify-between gap-4 pt-3">
                  <span className="shrink-0 text-[#68736A]">
                    Transaction ID
                  </span>
                  <span
                    title={reference}
                    className="max-w-[220px] truncate font-mono text-xs text-[#354239]"
                  >
                    {reference}
                  </span>
                </div>
              </div>

              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Button
                  type="button"
                  render={<Link href="/dashboard/user/payments" />}
                  nativeButton={false}
                  className="h-11 rounded-full bg-[#245B3A] px-6 text-white hover:bg-[#19482d]"
                >
                  View payment history
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  render={<Link href="/dashboard/user/orders" />}
                  nativeButton={false}
                  className="h-11 rounded-full border-[#DCE4D8] px-6 text-[#354239]"
                >
                  My Orders
                </Button>
              </div>
            </>
          ) : (
            <>
              <span className="mx-auto grid size-16 place-items-center rounded-full bg-[#FFF5DE] text-[#956A25]">
                <PackageSearch size={32} />
              </span>
              <h1 className="mt-5 text-2xl font-bold tracking-tight text-[#26332B] sm:text-3xl">
                Payment not confirmed yet
              </h1>
              <p className="mt-3 text-sm leading-6 text-[#68736A]">
                {errorMessage}
              </p>
              <p className="mt-2 text-xs text-[#879289]">
                If you completed payment on Stripe, please check your payment
                history.
              </p>

              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Button
                  type="button"
                  render={<Link href="/dashboard/user/payments" />}
                  nativeButton={false}
                  className="h-11 rounded-full bg-[#245B3A] px-6 text-white hover:bg-[#19482d]"
                >
                  View payment history
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  render={<Link href="/dashboard/user/orders" />}
                  nativeButton={false}
                  className="h-11 rounded-full border-[#DCE4D8] px-6 text-[#354239]"
                >
                  Back to My Orders
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
