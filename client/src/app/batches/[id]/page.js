"use client";

// Show full details for one open harvest batch.
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  ArrowLeft,
  CalendarDays,
  CircleDollarSign,
  MapPin,
  Package,
  Scale,
  Sprout,
  Store,
} from "lucide-react";
import { getBatchById } from "@/lib/actions/batch";
import { Button } from "@/components/ui/button";
import { BatchDetailSkeleton } from "@/components/shared/loading-skeletons";

export default function BatchDetailPage() {
  const { id } = useParams();
  const [batch, setBatch] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getBatchById(id)
      .then((result) => {
        if (active) setBatch(result.batch || null);
      })
      .catch((fetchError) => {
        if (active) {
          setError(fetchError.message || "Could not load this harvest batch.");
          toast.error(fetchError.message || "Could not load this harvest batch.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (isLoading) {
    return <BatchDetailSkeleton />;
  }

  if (error || !batch) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-xl rounded-3xl border border-[#E2E8DF] bg-white px-6 py-12 text-center shadow-sm">
          <Sprout size={32} className="mx-auto text-[#4D8B57]" />
          <p className="mt-4 text-lg font-semibold text-[#26332B]">{error || "Harvest batch not found."}</p>
          <p className="mt-2 text-sm text-[#68736A]">This harvest batch may have been removed or is no longer open.</p>
          <Button type="button" render={<Link href="/batches" />} nativeButton={false} className="mt-6 rounded-full bg-[#245B3A] text-white hover:bg-[#19482d]">
            <ArrowLeft size={16} /> Back to harvest batches
          </Button>
        </div>
      </div>
    );
  }

  const details = [
    { label: "District", value: batch.district || "—", icon: MapPin },
    { label: "Harvest date", value: batch.harvestDate ? new Date(batch.harvestDate).toLocaleDateString() : "—", icon: CalendarDays },
    { label: "Price per kg", value: `BDT ${batch.pricePerKg}`, icon: CircleDollarSign },
    { label: "Minimum order", value: `${batch.minOrderKg} kg`, icon: Scale },
    { label: "Available stock", value: `${batch.availableKg ?? 0} kg`, icon: Package },
    { label: "Delivery charge", value: `BDT ${batch.deliveryCharge ?? 0}`, icon: Sprout },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.35 }}>
        <Button type="button" variant="outline" render={<Link href="/batches" />} nativeButton={false} className="rounded-full">
          <ArrowLeft size={16} /> Back to harvest batches
        </Button>
      </motion.div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="grid min-h-72 place-items-center rounded-2xl border border-[#E2E8DF] bg-[#E6EFE2] bg-cover bg-center text-5xl font-bold text-[#245B3A]"
          style={batch.image ? { backgroundImage: `url('${batch.image}')` } : undefined}
        >
          {batch.image ? null : (batch.cropName || "KH").slice(0, 2).toUpperCase()}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col justify-center"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#EAF4E8] px-3 py-1 text-xs font-semibold text-[#397246]">{batch.cropName || "Harvest"}</span>
            <span className="rounded-full bg-[#F1F2F0] px-3 py-1 text-xs font-medium text-[#68736A]">{batch.category}</span>
            <span className="rounded-full bg-[#EAF4E8] px-3 py-1 text-xs font-semibold capitalize text-[#397246]">{batch.status}</span>
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#26332B]">{batch.title}</h1>
          <p className="mt-3 text-sm leading-7 text-[#59675D]">{batch.description || "No description provided."}</p>
          <p className="mt-4 flex items-center gap-2 text-sm text-[#68736A]">
            <Store size={16} className="text-[#4D8B57]" />
            {batch.farmName || batch.operatorName || "Verified farm group"}
          </p>
        </motion.div>
      </div>

      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="mt-6 rounded-2xl border border-[#E2E8DF] bg-white p-5 sm:p-6"
      >
        <h2 className="font-semibold text-[#26332B]">Batch details</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {details.map(({ label, value, icon: Icon }, index) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.25 + index * 0.05, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-xl border border-[#E7ECE4] bg-[#FAFBF9] p-4"
            >
              <p className="flex items-center gap-1.5 text-xs text-[#879289]"><Icon size={14} className="text-[#4D8B57]" /> {label}</p>
              <p className="mt-2 text-lg font-semibold text-[#26332B]">{value}</p>
            </motion.div>
          ))}
        </div>
      </motion.section>
    </div>
  );
}
