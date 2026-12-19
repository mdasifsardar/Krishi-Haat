// Render administrator overview placeholders and chart layout for later aggregation data.
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  CircleDollarSign,
  PackageCheck,
  ShieldCheck,
  Sprout,
  Users,
} from "lucide-react";
import { PageHeading } from "./shared";

// Keep metric labels and icon choices ready for aggregation results.
const overviewStats = [
  { label: "Total users", icon: Users, note: "aggregation not connected" },
  { label: "Total operators", icon: Sprout, note: "includes verification queue" },
  { label: "Total batches", icon: PackageCheck, note: "aggregation not connected" },
  { label: "Total revenue", icon: CircleDollarSign, note: "valid payments" },
];

// Keep chart rows empty until crop category revenue data is connected.
const revenueBars = [];

// Render placeholder cards and empty chart surfaces without fabricated figures.
export default function AdminOverviewPage() {
  return (
    <div className="mx-auto max-w-[1440px]">
      <PageHeading
        eyebrow="Platform analytics"
        title="Admin overview"
        description="A quick view of the KrishiHaat marketplace and platform performance."
      />

      <p className="mb-4 rounded-xl border border-[#E2E8DF] bg-white px-4 py-3 text-xs leading-5 text-[#68736A]">
        Overview figures and chart values will appear here after you connect your
        aggregation results.
      </p>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {overviewStats.map(({ label, icon: Icon, note }) => (
          <article
            key={label}
            className="rounded-2xl border border-[#E2E8DF] bg-white p-5 shadow-[0_4px_20px_rgba(36,91,58,0.035)] sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-[#68736A]">{label}</p>
                <p className="mt-3 text-2xl font-bold tracking-tight text-[#26332B] sm:text-[1.8rem]">
                  —
                </p>
              </div>
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#EDF3E8] text-[#245B3A]">
                <Icon size={20} />
              </span>
            </div>
            <div className="mt-4 flex items-center gap-1.5 text-xs text-[#879289]">
              <Activity size={14} />
              <span>Awaiting data</span>
              <span>{note}</span>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-[1.5fr_0.8fr]">
        <section className="rounded-2xl border border-[#E2E8DF] bg-white p-5 sm:p-6">
          <div className="mb-6 flex items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold text-[#26332B]">
                Revenue by crop category
              </h3>
              <p className="mt-1 text-xs text-[#849087]">Current period</p>
            </div>
            <div className="rounded-xl bg-[#EDF3E8] p-2.5 text-[#245B3A]">
              <BarChart3 size={19} />
            </div>
          </div>

          <div className="space-y-5">
            {revenueBars.map((bar) => (
              <div
                key={bar.label}
                className="grid grid-cols-[92px_1fr_64px] items-center gap-3 sm:grid-cols-[120px_1fr_80px]"
              >
                <span className="truncate text-xs font-medium text-[#58665C]">
                  {bar.label}
                </span>
                <div className="h-3 overflow-hidden rounded-full bg-[#EDF2EA]">
                  <div
                    className="h-full rounded-full bg-[#4D8B57]"
                    style={{ width: `${bar.value}%` }}
                  />
                </div>
                <span className="text-right text-xs font-semibold text-[#354239]">
                  {bar.amount}
                </span>
              </div>
            ))}
          </div>
          {revenueBars.length === 0 ? (
            <p className="rounded-xl bg-[#F5F7F2] px-4 py-8 text-center text-sm text-[#849087]">
              Revenue chart data will appear here when connected.
            </p>
          ) : null}
          <div className="mt-7 flex items-center gap-2 border-t border-[#EEF1EC] pt-4 text-xs text-[#849087]">
            <CircleDollarSign size={15} className="text-[#4D8B57]" />
            The chart is ready for category revenue results.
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
            <p className="text-sm font-medium text-[#354239]">
              Platform metrics are not connected yet.
            </p>
            <p className="mt-1 text-xs leading-5 text-[#68736A]">
              Connect your aggregation results to show verification, batch, and
              order summaries.
            </p>
          </div>
          <div className="mt-5 flex items-center gap-2 text-xs text-[#849087]">
            <ArrowUpRight size={14} /> Admin analytics will use live results.
          </div>
        </section>
      </div>
    </div>
  );
}
