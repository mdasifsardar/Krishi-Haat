"use client";

// Show the operator's real batches; edit/status actions are wired later.
import { useEffect, useState } from "react";
import { toast } from "sonner";
import Link from "next/link";
import { getMyBatches } from "@/lib/actions/operator";
import {
  Pencil,
  Plus,
  Search,
  Trash2,
  Truck,
  CheckCircle2,
  Ban,
  Eye,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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

export default function MyBatchesPage() {
  const [batches, setBatches] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All statuses");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);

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

  return (
    <div className="mx-auto max-w-[1440px]">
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
              <EmptyTableState columns={7} message="Loading batches..." />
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
                      <Button type="button" variant="ghost" size="icon" aria-label={`Edit ${batch.title}`} disabled={batch.status !== "open"}>
                        <Pencil size={16} />
                      </Button>
                      <Button type="button" variant="ghost" size="icon" aria-label={`Delete ${batch.title}`} className="text-[#B84036] hover:text-[#B84036]" disabled={batch.status !== "open"} onClick={() => setDeleteOpen(true)}>
                        <Trash2 size={16} />
                      </Button>
                      <Button type="button" variant="ghost" size="icon" aria-label={`View orders for ${batch.title}`} render={<Link href={`/dashboard/operator/my-batches/${batch._id}`} />} nativeButton={false}>
                        <Eye size={16} />
                      </Button>
                      <Button type="button" variant="ghost" className="h-9 rounded-lg px-2 text-xs text-[#4D8B57]" disabled={batch.status !== "open"}>
                        <Truck size={15} /> Dispatch
                      </Button>
                      <Button type="button" variant="ghost" className="h-9 rounded-lg px-2 text-xs text-[#397246]" disabled={batch.status !== "dispatched"}>
                        <CheckCircle2 size={15} /> Delivered
                      </Button>
                      <Button type="button" variant="ghost" className="h-9 rounded-lg px-2 text-xs text-[#B84036]" disabled={batch.status !== "open"} onClick={() => setCancelOpen(true)}>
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

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete batch?</DialogTitle>
            <DialogDescription>
              This batch can only be deleted when it has no confirmed orders.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" className="rounded-full">Keep batch</Button>
            <Button type="button" className="rounded-full bg-[#B84036] text-white">Delete batch</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel batch?</DialogTitle>
            <DialogDescription>
              Paid orders in this batch will become Refund Pending. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" className="rounded-full">Keep batch</Button>
            <Button type="button" className="rounded-full bg-[#B84036] text-white">Cancel batch</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
