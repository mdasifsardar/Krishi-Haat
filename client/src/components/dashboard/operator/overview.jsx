"use client";

// Operator overview UI only. Data and API calls will be connected later.
import Link from "next/link";
import { AlertCircle, CircleDollarSign, PackageCheck, Scale, Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeading } from "../admin/shared";
import BatchCard from "./batch-card";

const isVerified = false;

const overviewStats = [
  { key: "totalBatches", label: "Total batches", value: 12, icon: PackageCheck },
  { key: "openBatches", label: "Open batches", value: 4, icon: Sprout },
  { key: "totalKgSold", label: "Total kg sold", value: 1280, icon: Scale, suffix: "kg" },
  { key: "totalRevenue", label: "Total revenue", value: "BDT 57,600", icon: CircleDollarSign },
];

export default function OperatorOverviewPage() {
  return (
    <div className="mx-auto max-w-[1440px]">
      <PageHeading
        eyebrow="Farm group overview"
        title="Operator dashboard"
        description="A summary of your harvest batches, sales, and marketplace revenue."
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

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-[#26332B]">Your performance</h2>
          <p className="mt-1 text-sm text-[#68736A]">Numbers shown from aggregated batch and payment records.</p>
        </div>
        {isVerified ? (
          <Button type="button" render={<Link href="/dashboard/operator/add-batch" />} nativeButton={false} className="rounded-full bg-[#245B3A] text-white hover:bg-[#19482d]">
            <Sprout size={16} /> Add batch
          </Button>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {overviewStats.map(({ key, label, value, icon, suffix }) => (
          <BatchCard key={key} label={label} value={value} icon={icon} suffix={suffix} />
        ))}
      </div>

      <section className="mt-6 rounded-2xl border border-[#E2E8DF] bg-white p-5 sm:p-6">
        <h3 className="font-semibold text-[#26332B]">Next steps</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Link href="/dashboard/operator/my-batches" className="rounded-xl border border-[#E7ECE4] bg-[#FAFBF9] p-4 transition hover:border-[#4D8B57]">
            <p className="text-sm font-semibold text-[#354239]">Manage my batches</p>
            <p className="mt-1 text-xs text-[#879289]">Edit open batches, view orders, and update status.</p>
          </Link>
          <div className="rounded-xl border border-[#E7ECE4] bg-[#FAFBF9] p-4">
            <p className="text-sm font-semibold text-[#354239]">Verification</p>
            <p className="mt-1 text-xs text-[#879289]">Admin review is required before publishing new harvests.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
