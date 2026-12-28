"use client";

// Show one real batch with its (not yet connected) order list.
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import Link from "next/link";
import { ArrowLeft, PackageCheck, Scale, Users } from "lucide-react";
import { getBatchById } from "@/lib/actions/batch";
import { Button } from "@/components/ui/button";
import { EmptyTableState, PageHeading, StatusBadge, TableFrame } from "../admin/shared";
import BatchCard from "./batch-card";

// No orders exist in the database until the pre-order flow is built.
const orders = [];

export default function BatchOrdersPage() {
  const { id } = useParams();
  const [batch, setBatch] = useState(null);

  useEffect(() => {
    let active = true;
    getBatchById(id)
      .then((result) => { if (active) setBatch(result.batch || null); })
      .catch((error) => toast.error(error.message));
    return () => { active = false; };
  }, [id]);

  const soldKg = batch ? (batch.totalKg || 0) - (batch.availableKg || 0) : 0;
  const summaryCards = [
    { key: "orders", label: "Total orders", value: orders.length, icon: Users },
    { key: "sold", label: "Total kg sold", value: soldKg, icon: PackageCheck, suffix: "kg" },
    { key: "left", label: "Kg left", value: batch?.availableKg || 0, icon: Scale, suffix: "kg" },
  ];

  return (
    <div className="mx-auto max-w-[1440px]">
      <PageHeading
        eyebrow="Batch orders"
        title={batch?.title || "Batch orders"}
        description="Buyer list, delivery details, quantities, and payment status for this batch."
        action={
          <Button type="button" variant="outline" render={<Link href="/dashboard/operator/my-batches" />} nativeButton={false} className="rounded-full">
            <ArrowLeft size={16} /> Back to batches
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {summaryCards.map(({ key, label, value, icon, suffix }, index) => (
          <BatchCard key={key} index={index} label={label} value={value} icon={icon} suffix={suffix} note="Summary for this batch" />
        ))}
      </div>

      <section className="overflow-hidden rounded-2xl border border-[#E2E8DF] bg-white">
        <div className="border-b border-[#E9EDE7] p-5">
          <p className="font-semibold text-[#26332B]">Buyer orders <span className="ml-1 text-xs font-normal text-[#879289]">{orders.length} records</span></p>
        </div>
        <TableFrame>
          <thead>
            <tr className="border-b border-[#E9EDE7] bg-[#FAFBF9] text-xs font-semibold uppercase tracking-wide text-[#879289]">
              <th className="px-5 py-4">Buyer</th>
              <th className="px-5 py-4">Phone</th>
              <th className="px-5 py-4">Delivery district / address</th>
              <th className="px-5 py-4">Kg</th>
              <th className="px-5 py-4">Amount</th>
              <th className="px-5 py-4">Order status</th>
              <th className="px-5 py-4">Payment status</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <EmptyTableState columns={7} message="No orders found for this batch." />
            ) : (
              orders.map((order) => (
                <tr key={order.id} className="border-b border-[#EEF1EC] last:border-0">
                  <td className="px-5 py-4 font-semibold text-[#354239]">{order.name}</td>
                  <td className="px-5 py-4 text-[#59675D]">{order.phone}</td>
                  <td className="px-5 py-4 text-[#59675D]">{order.district}, {order.address}</td>
                  <td className="px-5 py-4 text-[#59675D]">{order.kg} kg</td>
                  <td className="px-5 py-4 font-semibold text-[#354239]">BDT {order.amount.toLocaleString("en-BD")}</td>
                  <td className="px-5 py-4"><StatusBadge status={order.orderStatus} /></td>
                  <td className="px-5 py-4"><StatusBadge status={order.paymentStatus} /></td>
                </tr>
              ))
            )}
          </tbody>
        </TableFrame>
      </section>
    </div>
  );
}
