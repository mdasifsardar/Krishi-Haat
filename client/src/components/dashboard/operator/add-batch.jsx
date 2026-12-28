"use client";

// Show the operator's add-batch form with real crops and session details.
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { createBatch, getActiveCrops } from "@/lib/actions/operator";
import {
  CalendarDays,
  CircleDollarSign,
  Info,
  Leaf,
  LoaderCircle,
  MapPin,
  Package,
  Scale,
  Sprout,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeading } from "../admin/shared";

function Field({ label, htmlFor, icon: Icon, suffix, children }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor} className="text-[#354239]">{label}</Label>
      <div className="relative">
        {Icon ? (
          <Icon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#879289]" />
        ) : null}
        {children}
        {suffix ? (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#879289]">{suffix}</span>
        ) : null}
      </div>
    </div>
  );
}

export default function AddBatchPage() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [crops, setCrops] = useState([]);
  const [isCropsLoading, setIsCropsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState({
    cropId: "",
    title: "",
    district: "",
    harvestDate: "",
    totalKg: "",
    pricePerKg: "",
    minOrderKg: "",
    deliveryCharge: "0",
    description: "",
  });

  useEffect(() => {
    let active = true;
    getActiveCrops()
      .then((result) => { if (active) setCrops(result.crops || []); })
      .catch((error) => toast.error(error.message))
      .finally(() => { if (active) setIsCropsLoading(false); });
    return () => { active = false; };
  }, []);

  const user = session?.user;

  const updateField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.cropId) {
      toast.error("Please select a crop.");
      return;
    }

    setIsSaving(true);
    try {
      await createBatch(form);
      toast.success("Batch published.");
      router.push("/dashboard/operator/my-batches");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeading
        eyebrow="Operator workspace"
        title="Add a batch"
        description="Create a harvest listing for buyers. Only verified operators can publish batches."
      />

      <section className="mb-6 rounded-2xl border border-[#D9E7D6] bg-[#F2F8F0] p-5">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-[#4D8B57]">
            <UserRound size={19} />
          </span>
          <div>
            <p className="font-semibold text-[#26332B]">Operator details</p>
            <p className="mt-1 text-sm text-[#68736A]">
              Read-only details are taken from the signed-in session.
            </p>
            <div className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
              <p><span className="text-[#879289]">Name: </span><span className="font-medium text-[#354239]">{user?.name || "-"}</span></p>
              <p><span className="text-[#879289]">Email: </span><span className="font-medium text-[#354239]">{user?.email || "-"}</span></p>
              <p><span className="text-[#879289]">Farm: </span><span className="font-medium text-[#354239]">{user?.farmName || "-"}</span></p>
            </div>
          </div>
        </div>
      </section>

      <form onSubmit={handleSubmit} className="rounded-2xl border border-[#E2E8DF] bg-white p-5 sm:p-7">
        <div className="mb-6 flex items-center gap-2 border-b border-[#EEF1EC] pb-5">
          <span className="grid size-10 place-items-center rounded-xl bg-[#EDF3E8] text-[#245B3A]"><Sprout size={19} /></span>
          <div>
            <h3 className="font-semibold text-[#26332B]">Batch information</h3>
            <p className="text-xs text-[#879289]">All fields are required.</p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="crop" className="text-[#354239]">Crop</Label>
            {isCropsLoading ? (
              <Skeleton className="h-11 w-full rounded-xl" />
            ) : (
            <Select
              value={form.cropId}
              onValueChange={(cropId) => setForm((current) => ({ ...current, cropId }))}
              items={crops.map((crop) => ({ value: crop._id, label: crop.name }))}
            >
              <SelectTrigger id="crop" className="h-11 w-full rounded-xl border-[#DCE4D8] bg-white px-3 text-sm">
                <SelectValue placeholder="Select an active crop" />
              </SelectTrigger>
              <SelectContent>
                {crops.length === 0 ? (
                  <p className="px-3 py-2 text-xs text-[#879289]">No active crops yet. Ask an admin to add crops.</p>
                ) : crops.map((crop) => (
                  <SelectItem key={crop._id} value={crop._id}>{crop.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            )}
          </div>

          <Field label="Title" htmlFor="title" icon={Package}>
            <Input id="title" name="title" value={form.title} onChange={updateField} placeholder="Fresh tomato harvest" className="h-11 rounded-xl border-[#DCE4D8] pl-9" required />
          </Field>

          <Field label="District" htmlFor="district" icon={MapPin}>
            <Input id="district" name="district" value={form.district} onChange={updateField} placeholder="Dhaka" className="h-11 rounded-xl border-[#DCE4D8] pl-9" required />
          </Field>

          <Field label="Harvest date" htmlFor="harvest-date" icon={CalendarDays}>
            <Input id="harvest-date" name="harvestDate" type="date" value={form.harvestDate} onChange={updateField} className="h-11 rounded-xl border-[#DCE4D8] pl-9" required />
          </Field>

          <Field label="Total kg" htmlFor="total-kg" icon={Scale} suffix="kg">
            <Input id="total-kg" name="totalKg" type="number" min="1" step="1" value={form.totalKg} onChange={updateField} placeholder="500" className="h-11 rounded-xl border-[#DCE4D8] pl-9 pr-12" required />
          </Field>

          <Field label="Price per kg" htmlFor="price" icon={CircleDollarSign} suffix="BDT">
            <Input id="price" name="pricePerKg" type="number" min="1" step="1" value={form.pricePerKg} onChange={updateField} placeholder="45" className="h-11 rounded-xl border-[#DCE4D8] pl-9 pr-14" required />
          </Field>

          <Field label="Minimum order" htmlFor="minimum-order" icon={Leaf} suffix="kg">
            <Input id="minimum-order" name="minOrderKg" type="number" min="1" step="1" value={form.minOrderKg} onChange={updateField} placeholder="5" className="h-11 rounded-xl border-[#DCE4D8] pl-9 pr-12" required />
          </Field>

          <Field label="Delivery charge" htmlFor="delivery-charge" icon={CircleDollarSign} suffix="BDT">
            <Input id="delivery-charge" name="deliveryCharge" type="number" min="0" step="1" value={form.deliveryCharge} onChange={updateField} placeholder="60" className="h-11 rounded-xl border-[#DCE4D8] pl-9 pr-14" required />
          </Field>
        </div>

        <div className="mt-5 space-y-2">
          <Label htmlFor="description" className="text-[#354239]">Description</Label>
          <textarea
            id="description"
            name="description"
            rows={4}
            value={form.description}
            onChange={updateField}
            placeholder="Describe the harvest quality, packing, and delivery details..."
            className="w-full rounded-xl border border-[#DCE4D8] bg-white px-3 py-3 text-sm text-[#26332B] outline-none placeholder:text-[#9AA49B] focus-visible:border-[#4D8B57] focus-visible:ring-2 focus-visible:ring-[#4D8B57]/20"
            required
          />
        </div>

        <div className="mt-5 flex items-start gap-2 rounded-xl bg-[#F7F9F5] px-4 py-3 text-sm text-[#68736A]">
          <Info size={16} className="mt-0.5 shrink-0 text-[#4D8B57]" />
          The batch uses the selected crop&rsquo;s image and is saved with status <strong className="font-semibold text-[#354239]">open</strong> and available kg equal to total kg.
        </div>

        <div className="mt-7 flex flex-col-reverse gap-3 border-t border-[#EEF1EC] pt-6 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" className="rounded-full" render={<Link href="/dashboard/operator/my-batches" />} nativeButton={false}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSaving} className="rounded-full bg-[#245B3A] text-white hover:bg-[#19482d]">
            {isSaving ? <><LoaderCircle size={16} className="animate-spin" /> Saving...</> : "Save batch"}
          </Button>
        </div>
      </form>
    </div>
  );
}
