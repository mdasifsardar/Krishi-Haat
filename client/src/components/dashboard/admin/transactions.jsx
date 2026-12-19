"use client";

// Render payment records, status filtering, and revenue placeholders without sample data.
import { useState } from "react";
import { CircleDollarSign, CreditCard } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmptyTableState, formatTaka, PageHeading, StatusBadge, TableFrame } from "./shared";

export default function AdminTransactionsPage() {
  const [status, setStatus] = useState("All statuses");
  const transactions = [];
  const filteredTransactions = transactions.filter(
    (transaction) => status === "All statuses" || transaction.status === status,
  );
  const paidTransactions = transactions.filter(
    (transaction) => transaction.status === "Paid",
  );
  const validRevenue = paidTransactions.reduce(
    (total, transaction) => total + transaction.amount,
    0,
  );

  return (
    <div className="mx-auto max-w-[1440px]">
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
            {transactions.length ? formatTaka(validRevenue) : "—"}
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
            {transactions.length ? paidTransactions.length : "—"}
          </p>
          <p className="mt-1 text-xs text-[#879289]">Paid records</p>
        </article>
      </div>

      <section className="overflow-hidden rounded-2xl border border-[#E2E8DF] bg-white">
        <div className="flex flex-col gap-3 border-b border-[#E9EDE7] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <p className="font-semibold text-[#26332B]">Payment records</p>
            <p className="mt-1 text-xs text-[#879289]">
              {filteredTransactions.length} transactions shown
            </p>
          </div>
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
              <SelectItem value="Refunded">Refunded</SelectItem>
            </SelectContent>
          </Select>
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
            {filteredTransactions.length === 0 ? (
              <EmptyTableState columns={7} message="No transactions match this status." />
            ) : (
              filteredTransactions.map((transaction) => (
                <tr key={transaction.id} className="border-b border-[#EEF1EC] last:border-0">
                  <td className="px-5 py-4 font-semibold text-[#354239]">{transaction.id}</td>
                  <td className="px-5 py-4">
                    <p className="font-medium text-[#354239]">{transaction.buyer}</p>
                    <p className="mt-1 text-xs text-[#879289]">to {transaction.operator}</p>
                  </td>
                  <td className="px-5 py-4 text-[#59675D]">{transaction.crop}</td>
                  <td className="px-5 py-4 font-semibold text-[#354239]">
                    {formatTaka(transaction.amount)}
                  </td>
                  <td className="px-5 py-4 text-[#59675D]">{transaction.method}</td>
                  <td className="px-5 py-4"><StatusBadge status={transaction.status} /></td>
                  <td className="px-5 py-4 text-[#59675D]">{transaction.date}</td>
                </tr>
              ))
            )}
          </tbody>
        </TableFrame>
      </section>
    </div>
  );
}
