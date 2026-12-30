"use client";

// Show full details for one open harvest batch and let a buyer place a pre-order.
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  ArrowLeft,
  CalendarDays,
  CircleDollarSign,
  LoaderCircle,
  MapPin,
  Package,
  Scale,
  ShoppingBasket,
  Sprout,
  Store,
} from "lucide-react";
import { getBatchById } from "@/lib/actions/batch";
import { createOrder } from "@/lib/actions/order";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { BatchDetailSkeleton } from "@/components/shared/loading-skeletons";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function BatchDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [batch, setBatch] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [isPlacing, setIsPlacing] = useState(false);
  const [form, setForm] = useState({ kg: "", phone: "", district: "", address: "" });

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

  const user = session?.user;
  const role = user?.role || "guest";

  const handlePreOrderClick = () => {
    if (!user) {
      router.push(`/login?next=/batches/${id}`);
      return;
    }
    if (role !== "user") {
      toast.error("Only buyer accounts can place pre-orders.");
      return;
    }
    setForm({
      kg: String(batch?.minOrderKg || ""),
      phone: user.phone || "",
      district: user.district || batch?.district || "",
      address: user.address || "",
    });
    setOpen(true);
  };

  const kg = Number(form.kg) || 0;
  const subtotal = kg * (Number(batch?.pricePerKg) || 0);
  const deliveryCharge = Number(batch?.deliveryCharge) || 0;
  const total = subtotal + deliveryCharge;

  const handlePlaceOrder = async (event) => {
    event.preventDefault();
    if (!batch) return;
    if (!Number.isInteger(kg) || kg <= 0) {
      toast.error("Enter a whole number of kilograms.");
      return;
    }
    if (kg < Number(batch.minOrderKg || 0)) {
      toast.error(`Minimum order is ${batch.minOrderKg} kg.`);
      return;
    }
    if (kg > Number(batch.availableKg || 0)) {
      toast.error("Not enough stock is available for this quantity.");
      return;
    }
    if (!form.phone.trim() || !form.district.trim() || !form.address.trim()) {
      toast.error("Please fill phone, district, and delivery address.");
      return;
    }

    setIsPlacing(true);
    try {
      const result = await createOrder({
        batchId: batch._id,
        kg,
        phone: form.phone.trim(),
        district: form.district.trim(),
        address: form.address.trim(),
      });
      setBatch((current) => (current ? { ...current, availableKg: result.order?.availableKg ?? Math.max(0, (current.availableKg || 0) - kg) } : current));
      toast.success("Pre-order placed successfully.");
      setOpen(false);
      router.push("/dashboard/user/orders");
    } catch (placeError) {
      toast.error(placeError.message || "Could not place this pre-order.");
    } finally {
      setIsPlacing(false);
    }
  };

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

  const canPreOrder = batch.status === "open" && Number(batch.availableKg) > 0;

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

          <div className="mt-6 rounded-2xl border border-[#DCE8D7] bg-[#F7FAF5] p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4D8B57]">Pre-order this harvest</p>
            <p className="mt-2 text-2xl font-bold text-[#26332B]">BDT {batch.pricePerKg} <span className="text-sm font-medium text-[#68736A]">/ kg</span></p>
            <p className="mt-1 text-sm text-[#68736A]">Minimum {batch.minOrderKg} kg · {batch.availableKg ?? 0} kg available</p>

            {canPreOrder ? (
              <Button type="button" onClick={handlePreOrderClick} className="mt-4 h-11 rounded-full bg-[#245B3A] px-6 text-white hover:bg-[#19482d]">
                <ShoppingBasket size={16} /> Pre-order now
              </Button>
            ) : (
              <p className="mt-4 rounded-xl bg-white px-4 py-3 text-sm text-[#68736A]">
                {batch.status !== "open" ? "This batch is not accepting pre-orders right now." : "This batch is currently out of stock."}
              </p>
            )}

            {!user ? <p className="mt-3 text-xs text-[#879289]">You&apos;ll be asked to log in as a buyer before placing an order.</p> : null}
          </div>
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

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Place a pre-order</DialogTitle>
            <DialogDescription>
              Reserve fresh produce from {batch.farmName || "this farm group"}. Your delivery details will be shared with the operator.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handlePlaceOrder} className="grid gap-4">
            <div className="rounded-xl border border-[#E7ECE4] bg-[#FAFBF9] p-4 text-sm text-[#59675D]">
              <p><span className="font-medium text-[#354239]">{batch.title}</span> · BDT {batch.pricePerKg}/kg</p>
              <p className="mt-1">Available: {batch.availableKg ?? 0} kg · Minimum: {batch.minOrderKg} kg</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="order-kg">Quantity (kg)</Label>
              <Input id="order-kg" type="number" min={batch.minOrderKg} max={batch.availableKg} step="1" value={form.kg} onChange={(e) => setForm((c) => ({ ...c, kg: e.target.value }))} className="h-11 rounded-xl border-[#DCE4D8]" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="order-phone">Phone number</Label>
              <Input id="order-phone" value={form.phone} onChange={(e) => setForm((c) => ({ ...c, phone: e.target.value }))} placeholder="01XXXXXXXXX" className="h-11 rounded-xl border-[#DCE4D8]" required />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="order-district">Delivery district</Label>
                <Input id="order-district" value={form.district} onChange={(e) => setForm((c) => ({ ...c, district: e.target.value }))} className="h-11 rounded-xl border-[#DCE4D8]" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="order-address">Delivery address</Label>
                <Input id="order-address" value={form.address} onChange={(e) => setForm((c) => ({ ...c, address: e.target.value }))} className="h-11 rounded-xl border-[#DCE4D8]" required />
              </div>
            </div>

            <div className="rounded-xl bg-[#F5F7F2] p-4 text-sm">
              <div className="flex items-center justify-between text-[#59675D]"><span>Subtotal</span><span>BDT {subtotal.toLocaleString("en-BD")}</span></div>
              <div className="mt-2 flex items-center justify-between text-[#59675D]"><span>Delivery charge</span><span>BDT {deliveryCharge.toLocaleString("en-BD")}</span></div>
              <div className="mt-3 flex items-center justify-between border-t border-[#E2E8DF] pt-3 font-semibold text-[#26332B]"><span>Total</span><span>BDT {total.toLocaleString("en-BD")}</span></div>
            </div>

            <p className="text-xs leading-5 text-[#879289]">Payment is not collected here yet. Your pre-order will be saved as unpaid/pending for the operator to confirm.</p>

            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => setOpen(false)} className="rounded-full">Cancel</Button>
              <Button type="submit" disabled={isPlacing} className="rounded-full bg-[#245B3A] text-white hover:bg-[#19482d]">
                {isPlacing ? <><LoaderCircle size={16} className="animate-spin" /> Placing...</> : "Confirm pre-order"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
