"use client";

// Show the operator's real batches with edit, delete, and status controls.
import { useEffect, useState } from "react";
import { toast } from "sonner";
import Link from "next/link";
import { deleteBatch, getMyBatches, updateBatch } from "@/lib/actions/operator";
import {
  Pencil,
  Plus,
  Search,
  Trash2,
  Truck,
  CheckCircle2,
  Ban,
  Eye,
  LoaderCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyTableState, PageHeading, StatusBadge, TableFrame } from "../admin/shared";
import { TableRowsSkeleton } from "@/components/shared/loading-skeletons";

function CropImage({ image, name }) {
  return (
    <span
      aria-hidden="true"
      className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#E6EFE2] bg-cover bg-center text-xs font-bold text-[#245B3A]"
      style={image ? { backgroundImage: `url('${image}')` } : undefined}
    >
      {image ? null : (name || "").slice(0, 2).toUpperCase()}
    </span>
  );
}

// Show a stored date as yyyy-mm-dd for date inputs without timezone shifting.
const toDateInput = (value) => {
  if (!value) return "";
  return String(value).slice(0, 10);
};

function EditBatchDialog({ batch, onClose, onSave }) {
  const [form, setForm] = useState({
    title: batch.title || "",
    district: batch.district || "",
    harvestDate: toDateInput(batch.harvestDate),
    totalKg: String(batch.totalKg ?? ""),
    pricePerKg: String(batch.pricePerKg ?? ""),
    minOrderKg: String(batch.minOrderKg ?? ""),
    deliveryCharge: String(batch.deliveryCharge ?? 0),
    description: batch.description || "",
  });
  const [isSaving, setIsSaving] = useState(false);

  const updateField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      await onSave(batch._id, form);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={(isOpen) => { if (!isOpen) onClose(); }}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle>Edit batch</DialogTitle>
          <DialogDescription>Update the harvest details for {batch.cropName}.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="edit-title">Title</Label>
              <Input id="edit-title" name="title" value={form.title} onChange={updateField} className="h-10 rounded-xl border-[#DCE4D8]" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-district">District</Label>
              <Input id="edit-district" name="district" value={form.district} onChange={updateField} className="h-10 rounded-xl border-[#DCE4D8]" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-harvest-date">Harvest date</Label>
              <Input id="edit-harvest-date" name="harvestDate" type="date" value={form.harvestDate} onChange={updateField} className="h-10 rounded-xl border-[#DCE4D8]" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-total-kg">Total kg</Label>
              <Input id="edit-total-kg" name="totalKg" type="number" min="1" step="1" value={form.totalKg} onChange={updateField} className="h-10 rounded-xl border-[#DCE4D8]" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-price">Price per kg (BDT)</Label>
              <Input id="edit-price" name="pricePerKg" type="number" min="1" step="1" value={form.pricePerKg} onChange={updateField} className="h-10 rounded-xl border-[#DCE4D8]" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-min-order">Minimum order (kg)</Label>
              <Input id="edit-min-order" name="minOrderKg" type="number" min="1" step="1" value={form.minOrderKg} onChange={updateField} className="h-10 rounded-xl border-[#DCE4D8]" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-delivery-charge">Delivery charge (BDT)</Label>
              <Input id="edit-delivery-charge" name="deliveryCharge" type="number" min="0" step="1" value={form.deliveryCharge} onChange={updateField} className="h-10 rounded-xl border-[#DCE4D8]" required />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="edit-description">Description</Label>
              <textarea
                id="edit-description"
                name="description"
                rows={3}
                value={form.description}
                onChange={updateField}
                className="w-full rounded-xl border border-[#DCE4D8] bg-white px-3 py-2 text-sm text-[#26332B] outline-none focus-visible:border-[#4D8B57] focus-visible:ring-2 focus-visible:ring-[#4D8B57]/20"
                required
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" className="rounded-full" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={isSaving} className="rounded-full bg-[#245B3A] text-white hover:bg-[#19482d]">
              {isSaving ? <><LoaderCircle size={16} className="animate-spin" /> Saving...</> : "Save changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function MyBatchesPage() {
  const [batches, setBatches] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All statuses");
  const [editingBatch, setEditingBatch] = useState(null);
  const [deletingBatch, setDeletingBatch] = useState(null);
  const [cancellingBatch, setCancellingBatch] = useState(null);
  const [isWorking, setIsWorking] = useState(false);

  useEffect(() => {
    let active = true;
    getMyBatches()
      .then((result) => { if (active) setBatches(result.batches || []); })
      .catch((error) => toast.error(error.message))
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, []);

  const filtered = batches.filter((batch) => {
    const matchesStatus = status === "All statuses" || String(batch.status || "").toLowerCase() === status.toLowerCase();
    const matchesSearch = `${batch.title || ""} ${batch.cropName || ""}`.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const replaceBatch = (updated) => {
    setBatches((current) => current.map((item) => (item._id === updated._id ? updated : item)));
  };

  const saveEdit = async (batchId, values) => {
    const result = await updateBatch(batchId, values);
    replaceBatch(result.batch);
    setEditingBatch(null);
    toast.success("Batch updated.");
  };

  const changeStatus = async (batch, action, message) => {
    setIsWorking(true);
    try {
      const result = await updateBatch(batch._id, { action });
      replaceBatch(result.batch);
      toast.success(message);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsWorking(false);
    }
  };

  const confirmDelete = async () => {
    if (!deletingBatch) return;
    setIsWorking(true);
    try {
      await deleteBatch(deletingBatch._id);
      setBatches((current) => current.filter((item) => item._id !== deletingBatch._id));
      toast.success("Batch deleted.");
      setDeletingBatch(null);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsWorking(false);
    }
  };

  const confirmCancel = async () => {
    if (!cancellingBatch) return;
    await changeStatus(cancellingBatch, "cancel", "Batch cancelled.");
    setCancellingBatch(null);
  };

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeading
        eyebrow="Operator workspace"
        title="My batches"
        description="Manage your harvest listings, stock, orders, and batch status."
        action={
          <Button type="button" render={<Link href="/dashboard/operator/add-batch" />} nativeButton={false} className="h-11 rounded-full bg-[#245B3A] px-5 text-white hover:bg-[#19482d]">
            <Plus size={17} /> Add batch
          </Button>
        }
      />

      <section className="overflow-hidden rounded-2xl border border-[#E2E8DF] bg-white">
        <div className="flex flex-col gap-3 border-b border-[#E9EDE7] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <p className="font-semibold text-[#26332B]">Harvest batches <span className="ml-1 text-xs font-normal text-[#879289]">{filtered.length} records</span></p>
            <p className="mt-1 text-xs text-[#879289]">Edit and delete controls are available only for eligible batches.</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#879289]" />
              <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search batches" className="h-10 rounded-xl border-[#DCE4D8] pl-9 sm:w-52" />
            </div>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger aria-label="Filter batches by status" className="h-10 w-full rounded-xl border-[#DCE4D8] bg-white px-3 text-sm text-[#354239] sm:w-44">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All statuses">All statuses</SelectItem>
                <SelectItem value="Open">Open</SelectItem>
                <SelectItem value="Dispatched">Dispatched</SelectItem>
                <SelectItem value="Delivered">Delivered</SelectItem>
                <SelectItem value="Cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <TableFrame>
          <thead>
            <tr className="border-b border-[#E9EDE7] bg-[#FAFBF9] text-xs font-semibold uppercase tracking-wide text-[#879289]">
              <th className="px-5 py-4">Batch</th>
              <th className="px-5 py-4">Crop</th>
              <th className="px-5 py-4">Harvest date</th>
              <th className="px-5 py-4">Sold / total</th>
              <th className="px-5 py-4">Price / kg</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <TableRowsSkeleton columns={7} />
            ) : filtered.length === 0 ? (
              <EmptyTableState columns={7} message="No batches found." />
            ) : (
              filtered.map((batch) => (
                <tr key={batch._id} className="border-b border-[#EEF1EC] last:border-0">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <CropImage image={batch.image} name={batch.title} />
                      <p className="font-semibold text-[#354239]">{batch.title}</p>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-[#59675D]">{batch.cropName}</td>
                  <td className="px-5 py-4 text-[#59675D]">{new Date(batch.harvestDate).toLocaleDateString()}</td>
                  <td className="px-5 py-4 text-[#59675D]">{(batch.totalKg || 0) - (batch.availableKg || 0)} / {batch.totalKg} kg</td>
                  <td className="px-5 py-4 text-[#59675D]">BDT {batch.pricePerKg}</td>
                  <td className="px-5 py-4"><StatusBadge status={batch.status} /></td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap justify-end gap-1">
                      <Button type="button" variant="ghost" size="icon" aria-label={`Edit ${batch.title}`} disabled={batch.status !== "open"} onClick={() => setEditingBatch(batch)}>
                        <Pencil size={16} />
                      </Button>
                      <Button type="button" variant="ghost" size="icon" aria-label={`Delete ${batch.title}`} className="text-[#B84036] hover:text-[#B84036]" disabled={batch.status !== "open"} onClick={() => setDeletingBatch(batch)}>
                        <Trash2 size={16} />
                      </Button>
                      <Button type="button" variant="ghost" size="icon" aria-label={`View orders for ${batch.title}`} render={<Link href={`/dashboard/operator/my-batches/${batch._id}`} />} nativeButton={false}>
                        <Eye size={16} />
                      </Button>
                      <Button type="button" variant="ghost" className="h-9 rounded-lg px-2 text-xs text-[#4D8B57]" disabled={batch.status !== "open" || isWorking} onClick={() => changeStatus(batch, "dispatch", "Batch dispatched.")}>
                        <Truck size={15} /> Dispatch
                      </Button>
                      <Button type="button" variant="ghost" className="h-9 rounded-lg px-2 text-xs text-[#397246]" disabled={batch.status !== "dispatched" || isWorking} onClick={() => changeStatus(batch, "deliver", "Batch marked delivered.")}>
                        <CheckCircle2 size={15} /> Delivered
                      </Button>
                      <Button type="button" variant="ghost" className="h-9 rounded-lg px-2 text-xs text-[#B84036]" disabled={batch.status !== "open" || isWorking} onClick={() => setCancellingBatch(batch)}>
                        <Ban size={15} /> Cancel
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </TableFrame>
      </section>

      {editingBatch ? (
        <EditBatchDialog
          batch={editingBatch}
          onClose={() => setEditingBatch(null)}
          onSave={saveEdit}
        />
      ) : null}

      <Dialog open={Boolean(deletingBatch)} onOpenChange={(isOpen) => { if (!isOpen) setDeletingBatch(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Are you sure?</DialogTitle>
            <DialogDescription>
              This will permanently delete &ldquo;{deletingBatch?.title}&rdquo;. This batch can only be deleted when it has no confirmed orders.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" className="rounded-full" onClick={() => setDeletingBatch(null)}>Keep batch</Button>
            <Button type="button" disabled={isWorking} className="rounded-full bg-[#B84036] text-white hover:bg-[#9C342C]" onClick={confirmDelete}>Delete batch</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(cancellingBatch)} onOpenChange={(isOpen) => { if (!isOpen) setCancellingBatch(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel batch?</DialogTitle>
            <DialogDescription>
              Paid orders in this batch will become Refund Pending. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" className="rounded-full" onClick={() => setCancellingBatch(null)}>Keep batch</Button>
            <Button type="button" disabled={isWorking} className="rounded-full bg-[#B84036] text-white hover:bg-[#9C342C]" onClick={confirmCancel}>Cancel batch</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
