"use client";

// Render a read-only batch table with a status filter and no seeded records.
import { useState } from "react";
import { Leaf } from "lucide-react";
import { EmptyTableState, PageHeading, StatusBadge, TableFrame } from "./shared";

export default function AdminBatchesPage() {
  const [status, setStatus] = useState("All statuses");
  const batches = [];
  const filteredBatches = batches.filter(
    (batch) => status === "All statuses" || batch.status === status,
  );

  return (
    <div className="mx-auto max-w-[1440px]">
      <PageHeading
        eyebrow="Marketplace inventory"
        title="All batches"
        description="Review harvest listings and track how much produce has sold."
        action={
          <select
            aria-label="Filter batches by status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="h-11 rounded-xl border border-[#DCE4D8] bg-white px-4 text-sm text-[#354239]"
          >
            <option>All statuses</option>
            <option>Open</option>
            <option>Completed</option>
            <option>Cancelled</option>
          </select>
        }
      />

      <section className="overflow-hidden rounded-2xl border border-[#E2E8DF] bg-white">
        <div className="border-b border-[#E9EDE7] p-5">
          <p className="font-semibold text-[#26332B]">
            Marketplace batches <span className="ml-1 text-xs font-normal text-[#879289]">{filteredBatches.length} records</span>
          </p>
        </div>
        <TableFrame>
          <thead>
            <tr className="border-b border-[#E9EDE7] bg-[#FAFBF9] text-xs font-semibold uppercase tracking-wide text-[#879289]">
              <th className="px-5 py-4">Batch</th>
              <th className="px-5 py-4">Operator</th>
              <th className="px-5 py-4">Crop</th>
              <th className="px-5 py-4">Harvest date</th>
              <th className="px-5 py-4">Sold / total</th>
              <th className="px-5 py-4">Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredBatches.length === 0 ? (
              <EmptyTableState columns={6} message="No batches match this status." />
            ) : (
              filteredBatches.map((batch) => (
                <tr key={batch.id} className="border-b border-[#EEF1EC] last:border-0">
                  <td className="px-5 py-4 font-semibold text-[#354239]">{batch.id}</td>
                  <td className="px-5 py-4 text-[#59675D]">{batch.operator}</td>
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center gap-2 text-[#59675D]">
                      <Leaf size={15} className="text-[#4D8B57]" /> {batch.crop}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-[#59675D]">{batch.harvest}</td>
                  <td className="px-5 py-4 text-[#59675D]">{batch.sold} / {batch.total} kg</td>
                  <td className="px-5 py-4"><StatusBadge status={batch.status} /></td>
                </tr>
              ))
            )}
          </tbody>
        </TableFrame>
      </section>
    </div>
  );
}
