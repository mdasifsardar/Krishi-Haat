"use client";

// Show live overview numbers for the signed-in buyer.
import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { CircleDollarSign, Package, Scale, ShoppingBag } from "lucide-react";
import { getUserOverview } from "@/lib/actions/user";
import { PageHeading } from "../admin/shared";
import BatchCard from "../operator/batch-card";

const formatCount = (value) => Number(value || 0).toLocaleString("en-BD");

export default function UserOverviewPage() {
  const [overview, setOverview] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getUserOverview()
      .then((result) => {
        if (active) setOverview(result.overview || {});
      })
      .catch((fetchError) => {
        if (active) {
          setError(fetchError.message || "Could not load your overview.");
          toast.error(fetchError.message || "Could not load your overview.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const stats = [
    { key: "totalOrders", label: "Total orders", value: overview?.totalOrders, icon: Package, note: "All your orders" },
    { key: "activeOrders", label: "Active orders", value: overview?.activeOrders, icon: ShoppingBag, note: "Pending, confirmed & dispatched" },
    { key: "totalKg", label: "Total kg reserved", value: overview?.totalKg, icon: Scale, suffix: "kg", note: "Excluding cancelled orders" },
    { key: "totalSpent", label: "Total spent", value: overview?.totalSpent, icon: CircleDollarSign, prefix: "BDT ", note: "Paid marketplace total" },
  ];

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeading
        eyebrow="Buyer overview"
        title="Your dashboard"
        description="Track your orders, purchases, and spending in one place."
      />

      {error ? (
        <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ key, label, value, icon, prefix = "", suffix = "", note }, index) => (
          <BatchCard
            key={key}
            index={index}
            label={label}
            value={`${prefix}${formatCount(value)}`}
            isLoading={isLoading || value === undefined}
            icon={icon}
            suffix={suffix}
            note={note}
          />
        ))}
      </div>

      <section className="mt-6 rounded-2xl border border-[#E2E8DF] bg-white p-5 sm:p-6">
        <h3 className="font-semibold text-[#26332B]">Quick guide</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Link href="/dashboard/user/orders" className="rounded-xl border border-[#E7ECE4] bg-[#FAFBF9] p-4 transition hover:border-[#4D8B57]">
            <p className="text-sm font-semibold text-[#354239]">My Orders</p>
            <p className="mt-1 text-xs text-[#879289]">See order status, payment status, and harvest details.</p>
          </Link>
          <Link href="/dashboard/user/payments" className="rounded-xl border border-[#E7ECE4] bg-[#FAFBF9] p-4 transition hover:border-[#4D8B57]">
            <p className="text-sm font-semibold text-[#354239]">Payment History</p>
            <p className="mt-1 text-xs text-[#879289]">Review transaction IDs, methods, and payment results.</p>
          </Link>
        </div>
      </section>
    </div>
  );
}
