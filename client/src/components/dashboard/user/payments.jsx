"use client";

// User payment history UI only. Data will be connected later.
import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmptyTableState, PageHeading, TableFrame } from "../admin/shared";

const payments = [
  { id: "p1", batch: "Fresh Tomato Harvest", crop: "Tomato", amount: 450, transactionId: "TXN-10021", method: "bKash", status: "VALID", date: "2026-12-14" },
  { id: "p2", batch: "Winter Potato Batch", crop: "Potato", amount: 860, transactionId: "TXN-10018", method: "Nagad", status: "VALID", date: "2026-12-10" },
  { id: "p3", batch: "Monsoon Onion Batch", crop: "Onion", amount: 320, transactionId: "TXN-10011", method: "Card", status: "CANCELLED", date: "2026-11-20" },
  { id: "p4", batch: "Fresh Cabbage Batch", crop: "Cabbage", amount: 420, transactionId: "TXN-10009", method: "bKash", status: "FAILED", date: "2026-11-18" },
];

function PaymentStatus({ status }) {
  const styles = {
    VALID: "bg-[#EAF4E8] text-[#397246]",
    FAILED: "bg-[#FCEDEB] text-[#B84036]",
    CANCELLED: "bg-[#F3F4F6] text-[#6B7280]",
  };
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status] || "bg-[#F1F2F0] text-[#737D75]"}`}>{status}</span>;
}

export default function UserPaymentsPage() {
  const [status, setStatus] = useState("All");
  const filtered = payments.filter((payment) => status === "All" || payment.status === status);

  return (
    <div className="mx-auto max-w-[1440px]">
      <PageHeading
        eyebrow="Buyer payments"
        title="Payment history"
        description="Review your payment records, transaction IDs, and payment outcomes."
      />

      <section className="overflow-hidden rounded-2xl border border-[#E2E8DF] bg-white">
        <div className="flex flex-col gap-3 border-b border-[#E9EDE7] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <p className="font-semibold text-[#26332B]">Payments <span className="ml-1 text-xs font-normal text-[#879289]">{filtered.length} records</span></p>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger aria-label="Filter payments by status" className="h-10 w-full rounded-xl border-[#DCE4D8] bg-white px-3 text-sm text-[#354239] sm:w-44">
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All</SelectItem>
              <SelectItem value="VALID">VALID</SelectItem>
              <SelectItem value="FAILED">FAILED</SelectItem>
              <SelectItem value="CANCELLED">CANCELLED</SelectItem>
            </SelectContent>
          </Select>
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
            {filtered.length === 0 ? (
              <EmptyTableState columns={6} message="No payments match this status." />
            ) : filtered.map((payment) => (
              <tr key={payment.id} className="border-b border-[#EEF1EC] last:border-0">
                <td className="px-5 py-4">
                  <p className="font-semibold text-[#354239]">{payment.batch}</p>
                  <p className="mt-1 text-xs text-[#879289]">{payment.crop}</p>
                </td>
                <td className="px-5 py-4 font-semibold text-[#354239]">BDT {payment.amount}</td>
                <td className="px-5 py-4 text-[#59675D]">{payment.transactionId}</td>
                <td className="px-5 py-4 text-[#59675D]">{payment.method}</td>
                <td className="px-5 py-4"><PaymentStatus status={payment.status} /></td>
                <td className="px-5 py-4 text-[#59675D]">{new Date(payment.date).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </TableFrame>
      </section>
    </div>
  );
}
