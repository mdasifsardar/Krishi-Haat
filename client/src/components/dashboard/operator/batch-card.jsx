"use client";

// Shared operator stat card UI for the overview and batch order summary.
import { Activity } from "lucide-react";

export default function BatchCard({ label, value, icon: Icon, note, suffix }) {
  return (
    <article className="rounded-2xl border border-[#E2E8DF] bg-white p-5 shadow-[0_4px_20px_rgba(36,91,58,0.035)] sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-[#68736A]">{label}</p>
          <p className="mt-3 text-2xl font-bold tracking-tight text-[#26332B] sm:text-[1.8rem]">
            {value}{suffix ? ` ${suffix}` : ""}
          </p>
        </div>
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#EDF3E8] text-[#245B3A]">
          <Icon size={20} />
        </span>
      </div>
      <div className="mt-4 flex items-center gap-1.5 text-xs text-[#879289]">
        <Activity size={14} />
        <span>{note || "Aggregated from your batches"}</span>
      </div>
    </article>
  );
}
