"use client";

// Display the signed-in operator's batch metrics from MongoDB aggregation results.
import { useEffect, useState } from "react";
import { Activity, PackageCheck, Scale, Sprout } from "lucide-react";
import { toast } from "sonner";
import { getOperatorOverview } from "@/lib/actions/operator";
import { PageHeading } from "../admin/shared";

// Keep operator overview labels and icons together for the metric cards.
const overviewStats = [
  { key: "totalBatches", label: "Total batches", icon: PackageCheck },
  { key: "activeBatches", label: "Active batches", icon: Sprout },
  { key: "totalKg", label: "Harvested quantity", icon: Scale, suffix: "kg" },
  { key: "soldKg", label: "Sold quantity", icon: Activity, suffix: "kg" },
];

// Fetch operator-only dashboard data from the protected overview API.
export default function OperatorOverviewPage() {
  const [overview, setOverview] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Load the aggregation response when the operator overview opens.
  useEffect(() => {
    let isCurrentRequest = true;

    const loadOverview = async () => {
      try {
        const result = await getOperatorOverview();
        if (!isCurrentRequest) return;

        setOverview(result.overview);
        setError("");
      } catch (fetchError) {
        if (isCurrentRequest) {
          setError(fetchError.message || "Could not load operator overview.");
          toast.error(fetchError.message || "Could not load operator overview.");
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

  return (
    <div className="mx-auto max-w-[1440px]">
      <PageHeading
        eyebrow="Farm group overview"
        title="Operator dashboard"
        description="A live summary of your harvest batches and quantities."
      />

      {error ? (
        <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {overviewStats.map(({ key, label, icon: Icon, suffix }) => (
          <article
            key={key}
            className="rounded-2xl border border-[#E2E8DF] bg-white p-5 shadow-[0_4px_20px_rgba(36,91,58,0.035)] sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-[#68736A]">{label}</p>
                <p className="mt-3 text-2xl font-bold tracking-tight text-[#26332B] sm:text-[1.8rem]">
                  {isLoading
                    ? "..."
                    : `${Number(overview?.[key] || 0).toLocaleString("en-BD")}${suffix ? ` ${suffix}` : ""}`}
                </p>
              </div>
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#EDF3E8] text-[#245B3A]">
                <Icon size={20} />
              </span>
            </div>
            <div className="mt-4 flex items-center gap-1.5 text-xs text-[#879289]">
              <Activity size={14} /> Aggregated from your batches
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
