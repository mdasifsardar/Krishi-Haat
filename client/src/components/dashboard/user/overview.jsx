"use client";

// User dashboard overview UI only. Data will be connected later.
import { CircleDollarSign, Package, Scale, ShoppingBag } from "lucide-react";
import { PageHeading } from "../admin/shared";
import BatchCard from "../operator/batch-card";

const stats = [
  { key: "totalOrders", label: "Total orders", value: 18, icon: Package, note: "All your orders" },
  { key: "activeOrders", label: "Active orders", value: 5, icon: ShoppingBag, note: "Confirmed and dispatched" },
  { key: "totalKgPurchased", label: "Total kg purchased", value: 240, icon: Scale, suffix: "kg", note: "From completed orders" },
  { key: "totalSpent", label: "Total spent", value: "BDT 12,400", icon: CircleDollarSign, note: "Paid marketplace total" },
];

export default function UserOverviewPage() {
  return (
    <div className="mx-auto max-w-[1440px]">
      <PageHeading
        eyebrow="Buyer overview"
        title="Your dashboard"
        description="Track your orders, purchases, and spending in one place."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ key, label, value, icon, suffix, note }) => (
          <BatchCard key={key} label={label} value={value} icon={icon} suffix={suffix} note={note} />
        ))}
      </div>

      <section className="mt-6 rounded-2xl border border-[#E2E8DF] bg-white p-5 sm:p-6">
        <h3 className="font-semibold text-[#26332B]">Quick guide</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[#E7ECE4] bg-[#FAFBF9] p-4">
            <p className="text-sm font-semibold text-[#354239]">My Orders</p>
            <p className="mt-1 text-xs text-[#879289]">See order status, payment status, and harvest details.</p>
          </div>
          <div className="rounded-xl border border-[#E7ECE4] bg-[#FAFBF9] p-4">
            <p className="text-sm font-semibold text-[#354239]">Payment History</p>
            <p className="mt-1 text-xs text-[#879289]">Review transaction IDs, methods, and payment results.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
