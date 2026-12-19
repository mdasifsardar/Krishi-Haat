"use client";

// Batch order-list UI only. Buyer data and actions will be connected later.
import Link from "next/link";
import { ArrowLeft, CircleDollarSign, PackageCheck, Scale, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyTableState, PageHeading, StatusBadge, TableFrame } from "../admin/shared";
import BatchCard from "./batch-card";

const orders = [
  { id: "o1", name: "Rahim Ahmed", phone: "01700-000001", district: "Dhaka", address: "Mirpur 10", kg: 10, amount: 450, orderStatus: "confirmed", paymentStatus: "paid" },
  { id: "o2", name: "Karim Sheikh", phone: "01700-000002", district: "Chattogram", address: "Agrabad", kg: 25, amount: 1125, orderStatus: "pending", paymentStatus: "pending" },
  { id: "o3", name: "Sumaiya Islam", phone: "01700-000003", district: "Sylhet", address: "Zindabazar", kg: 15, amount: 675, orderStatus: "delivered", paymentStatus: "paid" },
];

const summaryCards = [
  { key: "orders", label: "Total orders", value: 3, icon: Users },
  { key: "sold", label: "Total kg sold", value: 50, icon: PackageCheck, suffix: "kg" },
  { key: "left", label: "Kg left", value: 450, icon: Scale, suffix: "kg" },
  { key: "revenue", label: "Batch revenue", value: "BDT 1,125", icon: CircleDollarSign },
];

export default function BatchOrdersPage() {
  return (
    <div className="mx-auto max-w-[1440px]">
      <PageHeading
        eyebrow="Batch orders"
        title="Fresh Tomato Harvest"
        description="Buyer list, delivery details, quantities, and payment status for this batch."
        action={
          <Button type="button" variant="outline" render={<Link href="/dashboard/operator/my-batches" />} nativeButton={false} className="rounded-full">
            <ArrowLeft size={16} /> Back to batches
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map(({ key, label, value, icon, suffix }) => (
          <BatchCard key={key} label={label} value={value} icon={icon} suffix={suffix} note="Summary for this batch" />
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
