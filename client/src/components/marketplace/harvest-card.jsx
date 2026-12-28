"use client";

// Show one open harvest batch in the public marketplace.
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, CalendarDays, MapPin, Scale } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function HarvestCard({ batch }) {
  const harvestDate = batch.harvestDate
    ? new Date(batch.harvestDate).toLocaleDateString()
    : "—";

  return (
    <motion.article
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      whileHover={{
        y: -5,
        boxShadow: "0 18px 38px rgba(36, 91, 58, 0.1)",
        transition: { type: "spring", stiffness: 360, damping: 24 },
      }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col overflow-hidden rounded-2xl border border-[#E2E8DF] bg-white shadow-[0_4px_20px_rgba(36,91,58,0.035)] transition-colors hover:border-[#BED3B6]"
    >
      <div
        aria-hidden="true"
        className="grid h-48 w-full place-items-center bg-[#E6EFE2] bg-cover bg-center text-3xl font-bold text-[#245B3A]"
        style={batch.image ? { backgroundImage: `url('${batch.image}')` } : undefined}
      >
        {batch.image ? null : (batch.cropName || "KH").slice(0, 2).toUpperCase()}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-[#EAF4E8] px-2.5 py-1 text-xs font-semibold text-[#397246]">
            {batch.cropName || batch.category || "Harvest"}
          </span>
          <span className="text-xs font-medium text-[#879289]">{batch.category}</span>
        </div>

        <h3 className="mt-3 text-lg font-semibold leading-snug text-[#26332B]">
          {batch.title}
        </h3>

        <div className="mt-3 space-y-1.5 text-xs text-[#68736A]">
          <p className="flex items-center gap-1.5"><MapPin size={14} className="text-[#4D8B57]" /> {batch.district || "—"}</p>
          <p className="flex items-center gap-1.5"><CalendarDays size={14} className="text-[#4D8B57]" /> Harvest: {harvestDate}</p>
          <p className="flex items-center gap-1.5"><Scale size={14} className="text-[#4D8B57]" /> {batch.availableKg ?? 0} kg available</p>
        </div>

        <div className="mt-4 flex items-end justify-between gap-3 border-t border-[#EEF1EC] pt-4">
          <div>
            <p className="text-xs text-[#879289]">Price per kg</p>
            <p className="text-xl font-bold text-[#245B3A]">BDT {batch.pricePerKg}</p>
            <p className="mt-0.5 text-xs text-[#879289]">Min order {batch.minOrderKg} kg</p>
          </div>
          <Button
            type="button"
            render={<Link href={`/batches/${batch._id}`} />}
            nativeButton={false}
            className="h-10 rounded-full bg-[#245B3A] px-4 text-white hover:bg-[#19482d]"
          >
            Details <ArrowUpRight size={15} />
          </Button>
        </div>
      </div>
    </motion.article>
  );
}
