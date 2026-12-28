import { Skeleton } from "@/components/ui/skeleton";

// Match HarvestCard's image, badge, copy, and footer blocks while batches load.
export function HarvestCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-[#E2E8DF] bg-white shadow-[0_4px_20px_rgba(36,91,58,0.035)]">
      <Skeleton className="h-48 w-full rounded-none" />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="h-6 w-24 rounded-full" />
          <Skeleton className="h-3.5 w-16" />
        </div>
        <Skeleton className="mt-3 h-6 w-4/5" />
        <div className="mt-3 space-y-2">
          <Skeleton className="h-3.5 w-2/5" />
          <Skeleton className="h-3.5 w-3/5" />
          <Skeleton className="h-3.5 w-2/5" />
        </div>
        <div className="mt-4 flex items-end justify-between gap-3 border-t border-[#EEF1EC] pt-4">
          <div className="space-y-2">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-3 w-20" />
          </div>
          <Skeleton className="h-10 w-24 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function HarvestGridSkeleton({
  count = 3,
  className = "mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3",
}) {
  return (
    <div className={className} aria-busy="true" aria-label="Loading harvest batches">
      {Array.from({ length: count }, (_, index) => (
        <HarvestCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="rounded-2xl border border-[#E2E8DF] bg-white p-5 shadow-[0_4px_20px_rgba(36,91,58,0.035)] sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="w-full">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="mt-3 h-8 w-20" />
        </div>
        <Skeleton className="size-11 shrink-0 rounded-2xl" />
      </div>
      <Skeleton className="mt-4 h-3 w-40 max-w-full" />
    </div>
  );
}

export function StatCardsSkeleton({
  count = 4,
  className = "grid gap-4 sm:grid-cols-2 xl:grid-cols-4",
}) {
  return (
    <div className={className} aria-busy="true" aria-label="Loading summary">
      {Array.from({ length: count }, (_, index) => (
        <StatCardSkeleton key={index} />
      ))}
    </div>
  );
}

const cellWidths = ["w-40", "w-28", "w-32", "w-24", "w-20", "w-28", "w-24"];

// Render only <tr> rows so this slots directly into an existing table <tbody>.
export function TableRowsSkeleton({ columns = 6, rows = 5 }) {
  return (
    <>
      {Array.from({ length: rows }, (_, rowIndex) => (
        <tr key={rowIndex} className="border-b border-[#EEF1EC] last:border-0">
          {Array.from({ length: columns }, (_, colIndex) => (
            <td key={colIndex} className="px-5 py-4">
              {colIndex === 0 ? (
                <div className="flex items-center gap-3">
                  <Skeleton className="size-9 shrink-0 rounded-xl" />
                  <Skeleton className="h-4 w-28" />
                </div>
              ) : (
                <Skeleton
                  className={`h-4 ${cellWidths[colIndex % cellWidths.length]}`}
                />
              )}
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

export function TableSkeleton({ columns = 6, rows = 5 }) {
  return (
    <div
      className="overflow-x-auto rounded-2xl border border-[#E2E8DF] bg-white"
      aria-busy="true"
      aria-label="Loading table records"
    >
      <table className="w-full min-w-[760px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-[#E9EDE7] bg-[#FAFBF9]">
            {Array.from({ length: columns }, (_, colIndex) => (
              <th key={colIndex} className="px-5 py-4">
                <Skeleton className="h-3 w-20" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <TableRowsSkeleton columns={columns} rows={rows} />
        </tbody>
      </table>
    </div>
  );
}

export function PageHeaderSkeleton({ className = "mb-6 sm:mb-8" }) {
  return (
    <div className={className} aria-busy="true" aria-label="Loading page">
      <Skeleton className="h-3 w-36" />
      <Skeleton className="mt-3 h-8 w-64 max-w-full sm:w-80" />
      <Skeleton className="mt-3 h-4 w-96 max-w-full" />
    </div>
  );
}

export function DashboardPageSkeleton() {
  return (
    <div className="mx-auto max-w-7xl">
      <PageHeaderSkeleton />
      <StatCardsSkeleton />
      <div className="mt-6 rounded-2xl border border-[#E2E8DF] bg-white p-5 sm:p-6">
        <Skeleton className="mb-5 h-5 w-48" />
        <TableSkeleton columns={5} rows={4} />
      </div>
    </div>
  );
}

export function BatchDetailSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8" aria-busy="true" aria-label="Loading harvest batch">
      <Skeleton className="h-10 w-48 rounded-full" />
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Skeleton className="min-h-72 w-full rounded-2xl" />
        <div className="flex flex-col justify-center">
          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-6 w-24 rounded-full" />
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
          <Skeleton className="mt-4 h-9 w-4/5" />
          <Skeleton className="mt-4 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-5/6" />
          <Skeleton className="mt-6 h-4 w-48" />
        </div>
      </div>
      <div className="mt-6 rounded-2xl border border-[#E2E8DF] bg-white p-5 sm:p-6">
        <Skeleton className="h-5 w-32" />
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="rounded-xl border border-[#E7ECE4] bg-[#FAFBF9] p-4">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="mt-3 h-6 w-28" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function HomeSkeleton() {
  return (
    <div className="flex-1" aria-busy="true" aria-label="Loading KrishiHaat home">
      <section className="border-b border-[#E2E8DF] bg-[#F7F9F5]">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-20">
          <div>
            <Skeleton className="h-7 w-56 rounded-full" />
            <Skeleton className="mt-5 h-11 w-4/5" />
            <Skeleton className="mt-3 h-11 w-3/5" />
            <Skeleton className="mt-5 h-4 w-full max-w-xl" />
            <Skeleton className="mt-2 h-4 w-5/6 max-w-xl" />
            <div className="mt-7 flex gap-3">
              <Skeleton className="h-11 w-52 rounded-full" />
              <Skeleton className="h-11 w-44 rounded-full" />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {Array.from({ length: 3 }, (_, index) => (
              <div key={index} className="rounded-2xl border border-[#E2E8DF] bg-white p-5">
                <Skeleton className="size-10 rounded-xl" />
                <Skeleton className="mt-4 h-4 w-32" />
                <Skeleton className="mt-2 h-3 w-full" />
                <Skeleton className="mt-2 h-3 w-4/5" />
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="mt-3 h-8 w-72" />
        <HarvestGridSkeleton count={3} />
      </section>
    </div>
  );
}

export function BatchesListingSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8" aria-busy="true" aria-label="Loading harvest batches">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-3 h-9 w-64" />
          <Skeleton className="mt-3 h-4 w-80 max-w-full" />
        </div>
        <Skeleton className="h-5 w-24" />
      </div>
      <Skeleton className="mt-6 h-20 w-full rounded-2xl" />
      <HarvestGridSkeleton count={6} />
    </div>
  );
}

export function ProfileFormSkeleton() {
  return (
    <div className="mx-auto max-w-7xl" aria-busy="true" aria-label="Loading profile">
      <PageHeaderSkeleton className="mb-7" />
      <div className="overflow-hidden rounded-3xl border border-[#E2E8DF] bg-white shadow-[0_4px_20px_rgba(36,91,58,0.035)]">
        <div className="flex items-center gap-4 border-b border-[#E9EDE7] p-5 sm:p-7">
          <Skeleton className="size-16 shrink-0 rounded-full" />
          <div className="w-full">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="mt-2 h-3 w-56 max-w-full" />
            <Skeleton className="mt-3 h-9 w-32 rounded-full" />
          </div>
        </div>
        <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-7">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-11 w-full rounded-xl" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
