"use client";

// Show admin payment records and revenue totals from MongoDB.
import { useEffect, useState } from "react";
import { CircleDollarSign, CreditCard } from "lucide-react";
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
} from "./shared";
import { TableRowsSkeleton } from "@/components/shared/loading-skeletons";
import { getAdminPayments } from "@/lib/actions/payment";

export default function AdminTransactionsPage() {
  const [status, setStatus] = useState("All statuses");
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function loadTransactions() {
      try {
        const result = await getAdminPayments();
        if (!ignore) {
          setTransactions(result.payments || []);
          setError("");
        }
      } catch (fetchError) {
        if (!ignore) {
          setError(fetchError.message || "Could not load transactions.");
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    loadTransactions();

    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  const retryLoad = () => {
    setIsLoading(true);
    setError("");
    setReloadKey((key) => key + 1);
  };

  const filteredTransactions = transactions.filter(
    (transaction) => status === "All statuses" || transaction.status === status,
  );
  const paidTransactions = transactions.filter(
    (transaction) => transaction.status === "Paid",
  );
  const validRevenue = paidTransactions.reduce(
    (total, transaction) => total + (Number(transaction.amount) || 0),
    0,
  );

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeading
        eyebrow="Payments and revenue"
        title="Transactions"
        description="Review payment records, settlement methods, and successful marketplace revenue."
      />

      <div className="mb-5 grid gap-4 sm:grid-cols-2">
        <article className="rounded-2xl border border-[#E2E8DF] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-[#68736A]">Total valid revenue</p>
            <span className="grid size-10 place-items-center rounded-xl bg-[#EDF3E8] text-[#245B3A]">
              <CircleDollarSign size={18} />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-[#26332B]">
            {isLoading ? "…" : formatTaka(validRevenue)}
          </p>
          <p className="mt-1 text-xs text-[#879289]">Paid transaction total</p>
        </article>
        <article className="rounded-2xl border border-[#E2E8DF] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-[#68736A]">Successful payments</p>
            <span className="grid size-10 place-items-center rounded-xl bg-[#EDF3E8] text-[#245B3A]">
              <CreditCard size={18} />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-[#26332B]">
            {isLoading ? "…" : paidTransactions.length}
          </p>
          <p className="mt-1 text-xs text-[#879289]">Paid records</p>
        </article>
      </div>

      <section className="overflow-hidden rounded-2xl border border-[#E2E8DF] bg-white">
        <div className="flex flex-col gap-3 border-b border-[#E9EDE7] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <p className="font-semibold text-[#26332B]">Payment records</p>
            <p className="mt-1 text-xs text-[#879289]">
              {isLoading
                ? "…"
                : `${filteredTransactions.length} transactions shown`}
            </p>
          </div>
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
                aria-label="Filter transactions by status"
                className="h-10 w-full rounded-xl border-[#DCE4D8] bg-white px-3 text-sm text-[#354239] sm:w-48"
              >
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All statuses">All statuses</SelectItem>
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
              <th className="px-5 py-4">Transaction ID</th>
              <th className="px-5 py-4">Buyer / operator</th>
              <th className="px-5 py-4">Crop</th>
              <th className="px-5 py-4">Amount</th>
              <th className="px-5 py-4">Method</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Date</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <TableRowsSkeleton columns={7} />
            ) : error ? (
              <EmptyTableState columns={7} message={error} />
            ) : filteredTransactions.length === 0 ? (
              <EmptyTableState
                columns={7}
                message={
                  transactions.length === 0
                    ? "No payment records exist yet."
                    : "No transactions match this status."
                }
              />
            ) : (
              filteredTransactions.map((transaction) => {
                const reference =
                  transaction.paymentIntentId || transaction.sessionId || "—";
                const dateValue = transaction.paidAt || transaction.createdAt;

                return (
                  <tr
                    key={transaction._id}
                    className="border-b border-[#EEF1EC] last:border-0"
                  >
                    <td className="px-5 py-4 font-semibold text-[#354239]">
                      <span
                        title={reference}
                        className="block max-w-[180px] truncate font-mono text-xs"
                      >
                        {reference}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-[#354239]">
                        {transaction.buyerName ||
                          transaction.buyerEmail ||
                          "Buyer"}
                      </p>
                      <p className="mt-1 text-xs text-[#879289]">
                        to {transaction.farmName || "Operator"}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-[#59675D]">
                      {transaction.cropName || transaction.batchTitle || "—"}
                    </td>
                    <td className="px-5 py-4 font-semibold text-[#354239]">
                      {formatTaka(transaction.amount || 0)}
                    </td>
                    <td className="px-5 py-4 text-[#59675D]">
                      {transaction.method || "Stripe"}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={transaction.status || "Pending"} />
                    </td>
                    <td className="px-5 py-4 text-[#59675D]">
                      {dateValue ? new Date(dateValue).toLocaleDateString() : "—"}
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
