"use client";

// Show live platform metrics returned from MongoDB aggregation pipelines.
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  BarChart3,
  CircleDollarSign,
  PackageCheck,
  ShieldCheck,
  Sprout,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { getAdminOverview } from "@/lib/actions/admin";
import { Skeleton } from "@/components/ui/skeleton";
import { formatTaka, PageHeading } from "./shared";

// Keep metric labels and icons in one list for the responsive card layout.
const overviewStats = [
  { key: "totalUsers", label: "Total users", icon: Users },
  { key: "totalOperators", label: "Total operators", icon: Sprout },
  { key: "totalBatches", label: "Total batches", icon: PackageCheck },
  { key: "totalRevenue", label: "Total revenue", icon: CircleDollarSign },
];

// Load and render live administrator analytics.
export default function AdminOverviewPage() {
  const [overview, setOverview] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch the aggregation response once when the overview is mounted.
  useEffect(() => {
    let isCurrentRequest = true;

    const loadOverview = async () => {
      try {
        const result = await getAdminOverview();
        if (!isCurrentRequest) return;

        setOverview(result.overview);
        setError("");
      } catch (fetchError) {
        if (isCurrentRequest) {
          setError(fetchError.message || "Could not load admin overview.");
          toast.error(fetchError.message || "Could not load admin overview.");
        }
      } finally {
        if (isCurrentRequest) setIsLoading(false);
      }
    };

    // Results update state after the dashboard request completes.
    loadOverview();

    // Ignore the response if the overview page has been left.
    return () => {
      isCurrentRequest = false;
    };
  }, []);

  const categories = overview?.revenueByCategory || [];
  const maxRevenue = Math.max(...categories.map((item) => Number(item.revenue) || 0), 0);

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeading
        eyebrow="Platform analytics"
        title="Admin overview"
        description="A live summary of accounts, harvest batches, and marketplace revenue."
      />

      {error ? (
        <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {overviewStats.map(({ key, label, icon: Icon }, index) => {
          const value = overview?.[key];
          const displayValue =
            isLoading || value === undefined
              ? "..."
              : key === "totalRevenue"
                ? formatTaka(value)
                : Number(value).toLocaleString("en-BD");

          return (
            <motion.article
              key={key}
              initial={{ opacity: 0, y: 14 }}
              animate={{
                opacity: 1,
                y: 0,
                transition: { duration: 0.4, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] },
              }}
              whileHover={{
                y: -3,
                transition: { type: "spring", stiffness: 400, damping: 26 },
              }}
              className="rounded-2xl border border-[#E2E8DF] bg-white p-5 shadow-[0_4px_20px_rgba(36,91,58,0.035)] sm:p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-[#68736A]">{label}</p>
                  {isLoading || value === undefined ? (
                    <Skeleton className="mt-3 h-8 w-28" />
                  ) : (
                    <p className="mt-3 text-2xl font-bold tracking-tight text-[#26332B] sm:text-[1.8rem]">
                      {displayValue}
                    </p>
                  )}
                </div>
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#EDF3E8] text-[#245B3A]">
                  <Icon size={20} />
                </span>
              </div>
              <div className="mt-4 flex items-center gap-1.5 text-xs text-[#879289]">
                <Activity size={14} />
                <span>
                  {key === "totalOperators"
                    ? `${overview?.waitingOperators || 0} waiting for verification`
                    : key === "totalRevenue"
                      ? `${overview?.validPayments || 0} valid payments`
                      : "Aggregated from MongoDB"}
                </span>
              </div>
            </motion.article>
          );
        })}
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-[1.5fr_0.8fr]">
        <section className="rounded-2xl border border-[#E2E8DF] bg-white p-5 sm:p-6">
          <div className="mb-6 flex items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold text-[#26332B]">Revenue by crop category</h3>
              <p className="mt-1 text-xs text-[#849087]">Valid paid transactions</p>
            </div>
            <div className="rounded-xl bg-[#EDF3E8] p-2.5 text-[#245B3A]">
              <BarChart3 size={19} />
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-5" aria-busy="true" aria-label="Loading revenue data">
              {Array.from({ length: 4 }, (_, index) => (
                <div key={index} className="grid grid-cols-[92px_1fr_auto] items-center gap-3 sm:grid-cols-[120px_1fr_auto]">
                  <Skeleton className="h-3.5 w-20" />
                  <Skeleton className="h-3 w-full rounded-full" />
                  <Skeleton className="h-3.5 w-16" />
                </div>
              ))}
            </div>
          ) : categories.length ? (
            <div className="space-y-5">
              {categories.map((item) => (
                <div
                  key={item.category}
                  className="grid grid-cols-[92px_1fr_auto] items-center gap-3 sm:grid-cols-[120px_1fr_auto]"
                >
                  <span className="truncate text-xs font-medium text-[#58665C]">
                    {item.category}
                  </span>
                  <div className="h-3 overflow-hidden rounded-full bg-[#EDF2EA]">
                    <motion.div
                      className="h-full rounded-full bg-[#4D8B57]"
                      initial={{ width: 0 }}
                      animate={{ width: `${maxRevenue ? (Number(item.revenue) / maxRevenue) * 100 : 0}%` }}
                      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </div>
                  <span className="text-right text-xs font-semibold text-[#354239]">
                    {formatTaka(item.revenue)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="rounded-xl bg-[#F5F7F2] px-4 py-8 text-center text-sm text-[#849087]">
              No paid transaction data yet.
            </p>
          )}
          <div className="mt-7 flex items-center gap-2 border-t border-[#EEF1EC] pt-4 text-xs text-[#849087]">
            <CircleDollarSign size={15} className="text-[#4D8B57]" />
            Category revenue comes from the payment aggregation.
          </div>
        </section>

        <section className="rounded-2xl border border-[#E2E8DF] bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-[#26332B]">Platform health</h3>
              <p className="mt-1 text-xs text-[#849087]">Marketplace at a glance</p>
            </div>
            <span className="grid size-10 place-items-center rounded-xl bg-[#EDF3E8] text-[#4D8B57]">
              <ShieldCheck size={19} />
            </span>
          </div>
          <div className="mt-6 rounded-xl bg-[#F5F7F2] p-4">
            {isLoading ? (
              <Skeleton className="h-5 w-44" />
            ) : (
              <p className="text-sm font-medium text-[#354239]">
                {`${overview?.waitingOperators || 0} operators need review`}
              </p>
            )}
            <p className="mt-1 text-xs leading-5 text-[#68736A]">
              Operator verification counts are calculated from user records.
            </p>
          </div>
          <div className="mt-5 flex items-center gap-2 text-xs text-[#849087]">
            <Activity size={14} /> Dashboard counts update from live database records.
          </div>
        </section>
      </div>
    </div>
  );
}
