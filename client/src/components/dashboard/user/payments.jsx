"use client";

// Show buyer payment history and confirm Stripe payments when returning from Stripe.
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  EmptyTableState,
  formatTaka,
  PageHeading,
  StatusBadge,
  TableFrame,
} from "../admin/shared";
import { TableRowsSkeleton } from "@/components/shared/loading-skeletons";
import {
  confirmPaymentSession,
  getMyPayments,
} from "@/lib/actions/payment";

export default function UserPaymentsPage() {
  const router = useRouter();
  const [payments, setPayments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("All");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function loadPage() {
      // 1. Check URL for a Stripe session ID (payment success) or cancelled payment.
      const params = new URLSearchParams(window.location.search);
      const sessionId = params.get("session_id");
      const paymentResult = params.get("payment");

      if (sessionId) {
        try {
          const result = await confirmPaymentSession(sessionId);
          if (!ignore) {
            if (result.payment.status === "Paid") {
              toast.success("Payment successful! Your order is now paid.");
            } else {
              toast.info(
                "Payment is not completed yet. You can try paying again from My Orders.",
              );
            }
          }
        } catch (verifyError) {
          if (!ignore) {
            toast.error(verifyError.message || "Could not verify payment.");
          }
        }
      } else if (paymentResult === "cancelled") {
        toast.info("Payment was cancelled. You can try again from My Orders.");
      }

      // 2. Clean the URL so refreshing the page does not repeat the toast.
      if (window.location.search) {
        router.replace("/dashboard/user/payments", { scroll: false });
      }

      // 3. Load the buyer's payment records from the database.
      try {
        const result = await getMyPayments();
        if (!ignore) {
          setPayments(result.payments || []);
          setError("");
        }
      } catch (fetchError) {
        if (!ignore) {
          setError(fetchError.message || "Could not load your payments.");
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    loadPage();

    return () => {
      ignore = true;
    };
  }, [router, reloadKey]);

  const retryLoad = () => {
    setIsLoading(true);
    setError("");
    setReloadKey((key) => key + 1);
  };

  const filtered = payments.filter(
    (payment) => status === "All" || payment.status === status,
  );

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeading
        eyebrow="Buyer payments"
        title="Payment history"
        description="Review your payment records, transaction IDs, and payment outcomes."
        action={
          <Button
            type="button"
            render={<Link href="/dashboard/user/orders" />}
            nativeButton={false}
            className="rounded-full bg-[#245B3A] text-white hover:bg-[#19482d]"
          >
            Go to My Orders
          </Button>
        }
      />

      <section className="overflow-hidden rounded-2xl border border-[#E2E8DF] bg-white">
        <div className="flex flex-col gap-3 border-b border-[#E9EDE7] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <p className="font-semibold text-[#26332B]">
            Payments{" "}
            <span className="ml-1 text-xs font-normal text-[#879289]">
              {isLoading ? "…" : `${filtered.length} records`}
            </span>
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {error ? (
              <Button
                type="button"
                variant="outline"
                onClick={retryLoad}
                className="h-10 rounded-xl border-[#DCE4D8]"
              >
                Try again
              </Button>
            ) : null}
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger
                aria-label="Filter payments by status"
                className="h-10 w-full rounded-xl border-[#DCE4D8] bg-white px-3 text-sm text-[#354239] sm:w-44"
              >
                <SelectValue placeholder="All" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All</SelectItem>
                <SelectItem value="Paid">Paid</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Failed">Failed</SelectItem>
                <SelectItem value="Refund Pending">Refund Pending</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <TableFrame>
          <thead>
            <tr className="border-b border-[#E9EDE7] bg-[#FAFBF9] text-xs font-semibold uppercase tracking-wide text-[#879289]">
              <th className="px-5 py-4">Batch / crop</th>
              <th className="px-5 py-4">Amount</th>
              <th className="px-5 py-4">Transaction ID</th>
              <th className="px-5 py-4">Method</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Date</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <TableRowsSkeleton columns={6} />
            ) : error ? (
              <EmptyTableState columns={6} message={error} />
            ) : filtered.length === 0 ? (
              <EmptyTableState
                columns={6}
                message={
                  payments.length === 0
                    ? "No payments recorded yet. Pay for an unpaid pre-order from My Orders to get started."
                    : "No payments match this status."
                }
              />
            ) : (
              filtered.map((payment) => {
                const reference =
                  payment.paymentIntentId || payment.sessionId || "—";
                const dateValue = payment.paidAt || payment.createdAt;

                return (
                  <tr
                    key={payment._id}
                    className="border-b border-[#EEF1EC] last:border-0"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#354239]">
                        {payment.batchTitle || "Harvest order"}
                      </p>
                      <p className="mt-1 text-xs text-[#879289]">
                        {payment.cropName || payment.farmName || ""}
                      </p>
                    </td>
                    <td className="px-5 py-4 font-semibold text-[#354239]">
                      {formatTaka(payment.amount || 0)}
                    </td>
                    <td className="px-5 py-4 text-[#59675D]">
                      <span
                        title={reference}
                        className="block max-w-[180px] truncate font-mono text-xs"
                      >
                        {reference}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-[#59675D]">
                      {payment.method || "Stripe"}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={payment.status || "Pending"} />
                    </td>
                    <td className="px-5 py-4 text-[#59675D]">
                      {dateValue
                        ? new Date(dateValue).toLocaleDateString()
                        : "—"}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </TableFrame>
      </section>
    </div>
  );
}
