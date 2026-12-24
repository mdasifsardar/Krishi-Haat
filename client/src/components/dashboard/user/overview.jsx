"use client";

// Show the signed-in buyer's real overview numbers.
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { CircleDollarSign, Package, Scale, ShoppingBag } from "lucide-react";
import { getUserOverview } from "@/lib/actions/user";
import { PageHeading } from "../admin/shared";
import BatchCard from "../operator/batch-card";

export default function UserOverviewPage() {
  const [overview, setOverview] = useState({});

  useEffect(() => {
    let active = true;
    getUserOverview()
      .then((result) => { if (active) setOverview(result); })
      .catch((error) => toast.error(error.message));
    return () => { active = false; };
  }, []);

  const stats = [
    { key: "totalOrders", label: "Total orders", value: overview.totalOrders || 0, icon: Package, note: "All your orders" },
    { key: "activeOrders", label: "Active orders", value: overview.activeOrders || 0, icon: ShoppingBag, note: "Confirmed and dispatched" },
    { key: "totalKgPurchased", label: "Total kg purchased", value: overview.totalKg || 0, icon: Scale, suffix: "kg", note: "From completed orders" },
    { key: "totalSpent", label: "Total spent", value: `BDT ${(overview.totalSpent || 0).toLocaleString("en-BD")}`, icon: CircleDollarSign, note: "Paid marketplace total" },
  ];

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
