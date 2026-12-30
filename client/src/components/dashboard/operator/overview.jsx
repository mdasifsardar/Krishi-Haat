"use client";

// Show live batch numbers for the signed-in operator.
import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  AlertCircle,
  ArrowRight,
  CircleDollarSign,
  Package,
  PackageCheck,
  Scale,
  Sprout,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getOperatorOverview } from "@/lib/actions/operator";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatTaka, PageHeading } from "../admin/shared";
import BatchCard from "./batch-card";

const formatCount = (value) => Number(value || 0).toLocaleString("en-BD");

export default function OperatorOverviewPage() {
  const { data: session } = authClient.useSession();
  const [overview, setOverview] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const isVerified = session?.user?.isVerified === true;

  useEffect(() => {
    let active = true;
    getOperatorOverview()
      .then((result) => {
        if (active) setOverview(result.overview || {});
      })
      .catch((fetchError) => {
        if (active) {
          setError(fetchError.message || "Could not load operator overview.");
          toast.error(fetchError.message || "Could not load operator overview.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const overviewStats = [
    { key: "totalRevenue", label: "Total revenue", value: overview?.totalRevenue, icon: CircleDollarSign, formatter: formatTaka },
    { key: "totalBatches", label: "Total batches", value: overview?.totalBatches, icon: PackageCheck },
    { key: "openBatches", label: "Open batches", value: overview?.openBatches, icon: Sprout },
    { key: "soldKg", label: "Total kg sold", value: overview?.soldKg, icon: Scale, suffix: "kg" },
    { key: "totalKg", label: "Total kg listed", value: overview?.totalKg, icon: Package, suffix: "kg" },
  ];

  const statusBreakdown = [
    { label: "Open", value: overview?.openBatches },
    { label: "Dispatched", value: overview?.dispatchedBatches },
    { label: "Delivered", value: overview?.deliveredBatches },
    { label: "Cancelled", value: overview?.cancelledBatches },
  ];

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeading
        eyebrow="Farm group overview"
        title="Operator dashboard"
        description="A live summary of your harvest batches and sales from the database."
      />

      {!isVerified ? (
        <section className="mb-6 flex flex-col gap-4 rounded-2xl border border-[#F1D6A5] bg-[#FFF8E8] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-[#A16A22]"><AlertCircle size={20} /></span>
            <div>
              <h3 className="font-semibold text-[#6C4B1E]">Verification pending</h3>
              <p className="mt-1 text-sm leading-6 text-[#846837]">
                Your account is not verified yet. You can review your dashboard, but you cannot add batches until an administrator verifies your farm.
              </p>
            </div>
          </div>
          <Button type="button" variant="outline" className="shrink-0 rounded-full border-[#D9BE8B] text-[#7C5A22]">
            Verification in review
          </Button>
        </section>
      ) : null}

      {error ? (
        <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-[#26332B]">Your performance</h2>
          <p className="mt-1 text-sm text-[#68736A]">Numbers shown from your batch records.</p>
        </div>
        {isVerified ? (
          <Button type="button" render={<Link href="/dashboard/operator/add-batch" />} nativeButton={false} className="rounded-full bg-[#245B3A] text-white hover:bg-[#19482d]">
            <Sprout size={16} /> Add batch
          </Button>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {overviewStats.map(({ key, label, value, icon, suffix, formatter }, index) => (
          <BatchCard
            key={key}
            index={index}
            label={label}
            value={(formatter || formatCount)(value)}
            isLoading={isLoading || value === undefined}
            icon={icon}
            suffix={suffix}
          />
        ))}
      </div>

      <section className="mt-6 rounded-2xl border border-[#E2E8DF] bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-semibold text-[#26332B]">Batch status</h3>
            <p className="mt-1 text-xs text-[#879289]">How your posted batches are progressing.</p>
          </div>
          <Link href="/dashboard/operator/my-batches" className="inline-flex items-center gap-1 text-xs font-semibold text-[#245B3A] hover:underline">
            Manage my batches <ArrowRight size={14} />
          </Link>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {statusBreakdown.map(({ label, value }) => (
            <div key={label} className="rounded-xl border border-[#E7ECE4] bg-[#FAFBF9] p-4">
              <p className="text-xs font-medium text-[#879289]">{label}</p>
              {isLoading || value === undefined ? (
                <Skeleton className="mt-2 h-7 w-14" />
              ) : (
                <p className="mt-2 text-xl font-bold text-[#26332B]">
                  {formatCount(value)}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="mt-6 rounded-2xl border border-[#E2E8DF] bg-white p-5 sm:p-6">
        <h3 className="font-semibold text-[#26332B]">Next steps</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Link href="/dashboard/operator/my-batches" className="rounded-xl border border-[#E7ECE4] bg-[#FAFBF9] p-4 transition hover:border-[#4D8B57]">
            <p className="text-sm font-semibold text-[#354239]">Manage my batches</p>
            <p className="mt-1 text-xs text-[#879289]">Edit open batches, view orders, and update status.</p>
          </Link>
          <Link href="/dashboard/profile" className="rounded-xl border border-[#E7ECE4] bg-[#FAFBF9] p-4 transition hover:border-[#4D8B57]">
            <p className="text-sm font-semibold text-[#354239]">Farm profile</p>
            <p className="mt-1 text-xs text-[#879289]">Keep your farm details and contact information up to date.</p>
          </Link>
        </div>
      </section>
    </div>
  );
}
