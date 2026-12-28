"use client";

// Provide crop catalog editing controls with no seeded sample records.
import { useEffect, useState } from "react";
import { LoaderCircle, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { uploadImage } from "@/lib/actions/upload";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmptyTableState, PageHeading, TableFrame } from "./shared";
import { TableRowsSkeleton } from "@/components/shared/loading-skeletons";
import {
  createAdminCrop,
  deleteAdminCrop,
  editAdminCrop,
  getAdminCrops,
  setAdminCropStatus,
} from "@/lib/actions/admin";

// Keep crop creation and editing in one modal component.
function CropModal({ crop, onClose, onSave }) {
  const [form, setForm] = useState({
    name: crop?.name || "",
    category: crop?.category || "Vegetable",
    season: crop?.season || "Winter",
    image: crop?.image || "",
  });
  const [isUploading, setIsUploading] = useState(false);

  // Keep editable crop attributes inside the modal's controlled state.
  const updateField = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  // Upload the selected image to imgbb and store the hosted URL.
  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file.");
      return;
    }

    setIsUploading(true);
    try {
      const url = await uploadImage(file);
      setForm((current) => ({ ...current, image: url }));
      toast.success("Image uploaded.");
    } catch (error) {
      toast.error(error.message || "Image upload failed.");
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  };

  return (
    <Dialog
      open
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
    >
      <DialogContent>
        <DialogHeader className="mb-2 flex-row items-start justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#4D8B57]">
              Crop catalog
            </p>
            <DialogTitle className="mt-1">
              {crop ? "Edit crop" : "Add a crop"}
            </DialogTitle>
            <DialogDescription className="mt-1">
              Enter the crop details and save them to the catalog.
            </DialogDescription>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Close crop form"
          >
            <X size={18} />
          </Button>
        </DialogHeader>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSave(form);
          }}
          className="space-y-4"
        >
          <div className="space-y-2">
            <Label htmlFor="crop-name" className="text-[#354239]">
              Crop name
            </Label>
            <Input
              id="crop-name"
              name="name"
              value={form.name}
              onChange={updateField}
              required
              placeholder="Crop name"
              className="h-11 rounded-xl border-[#DCE4D8]"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="crop-category" className="text-[#354239]">
                Category
              </Label>
              <Select
                value={form.category}
                onValueChange={(category) =>
                  setForm((current) => ({ ...current, category }))
                }
              >
                <SelectTrigger
                  id="crop-category"
                  className="h-11 w-full rounded-xl border-[#DCE4D8] bg-white px-3 text-sm"
                >
                  <SelectValue placeholder="Choose a category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Vegetable">Vegetable</SelectItem>
                  <SelectItem value="Fruit">Fruit</SelectItem>
                  <SelectItem value="Grain">Grain</SelectItem>
                  <SelectItem value="Dairy">Dairy</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="crop-season" className="text-[#354239]">
                Season
              </Label>
              <Select
                value={form.season}
                onValueChange={(season) =>
                  setForm((current) => ({ ...current, season }))
                }
              >
                <SelectTrigger
                  id="crop-season"
                  className="h-11 w-full rounded-xl border-[#DCE4D8] bg-white px-3 text-sm"
                >
                  <SelectValue placeholder="Choose a season" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Summer">Summer</SelectItem>
                  <SelectItem value="Monsoon">Monsoon</SelectItem>
                  <SelectItem value="Winter">Winter</SelectItem>
                  <SelectItem value="Year-round">Year-round</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="crop-image" className="text-[#354239]">
              Crop image
            </Label>
            <div className="flex items-center gap-4">
              <span
                aria-hidden="true"
                className="grid size-16 shrink-0 place-items-center rounded-xl bg-[#E6EFE2] bg-cover bg-center text-xs font-bold text-[#245B3A]"
                style={
                  form.image
                    ? { backgroundImage: `url('${form.image}')` }
                    : undefined
                }
              >
                {form.image ? null : "IMG"}
              </span>
              <div className="min-w-0 flex-1">
                <Input
                  id="crop-image"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={isUploading}
                  className="h-11 rounded-xl border-[#DCE4D8] file:mr-3 file:rounded-md file:border-0 file:bg-[#EDF3E8] file:px-2 file:text-xs file:font-medium file:text-[#245B3A]"
                />
                {isUploading ? (
                  <p className="mt-2 flex items-center gap-2 text-xs text-[#68736A]">
                    <LoaderCircle size={14} className="animate-spin" />{" "}
                    Uploading image...
                  </p>
                ) : null}
                {form.image && !isUploading ? (
                  <button
                    type="button"
                    onClick={() =>
                      setForm((current) => ({ ...current, image: "" }))
                    }
                    className="mt-2 cursor-pointer text-xs text-[#B84036] hover:underline"
                  >
                    Remove image
                  </button>
                ) : null}
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="rounded-full"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isUploading}
              className="rounded-full bg-[#245B3A] text-white hover:bg-[#19482d]"
            >
              {isUploading ? "Uploading..." : "Save crop"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// Render searchable crop management with local controls ready for API wiring.
export default function AdminCropsPage() {
  const [crops, setCrops] = useState([]);
  const [editingCrop, setEditingCrop] = useState(undefined);
  const [deletingCrop, setDeletingCrop] = useState(null);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // Read the crop list from the protected admin API.
  useEffect(() => {
    let active = true;
    getAdminCrops()
      .then((result) => {
        if (active) setCrops(result.crops || []);
      })
      .catch((error) => toast.error(error.message))
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  const filteredCrops = crops.filter((crop) =>
    `${crop.name} ${crop.category}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  // Add a crop or update the selected crop in local state.
  const saveCrop = async (form) => {
    try {
      if (editingCrop?._id) {
        const result = await editAdminCrop(editingCrop._id, form);
        setCrops((current) =>
          current.map((crop) =>
            crop._id === editingCrop._id ? result.crop : crop,
          ),
        );
        toast.success("Crop updated.");
      } else {
        const result = await createAdminCrop(form);
        setCrops((current) => [...current, result.crop]);
        toast.success("Crop added to the catalog.");
      }
      setEditingCrop(undefined);
    } catch (error) {
      toast.error(error.message);
    }
  };

  // Delete only after the admin confirms in the dialog.
  const deleteCrop = () => {
    if (!deletingCrop) return;
    deleteAdminCrop(deletingCrop._id)
      .then(() => {
        setCrops((current) => current.filter((item) => item._id !== deletingCrop._id));
        toast.success("Crop deleted.");
      })
      .catch((error) => toast.error(error.message))
      .finally(() => setDeletingCrop(null));
  };

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeading
        eyebrow="Catalog management"
        title="Manage crops"
        description="Maintain the crop catalog offered by farmer groups across the marketplace."
        action={
          <Button
            type="button"
            onClick={() => setEditingCrop(null)}
            className="h-11 rounded-full bg-[#245B3A] px-5 text-white hover:bg-[#19482d]"
          >
            <Plus size={17} /> Add crop
          </Button>
        }
      />

      <section className="overflow-hidden rounded-2xl border border-[#E2E8DF] bg-white">
        <div className="flex flex-col gap-3 border-b border-[#E9EDE7] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <p className="font-semibold text-[#26332B]">
              Crop catalog{" "}
              <span className="ml-1 text-xs font-normal text-[#879289]">
                {crops.length} crops
              </span>
            </p>
            <p className="mt-1 text-xs text-[#879289]">
              Crop details are saved to the catalog.
            </p>
          </div>
          <div className="relative w-full sm:max-w-xs">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#879289]"
            />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search crops"
              className="h-10 rounded-xl border-[#DCE4D8] pl-9"
            />
          </div>
        </div>

        <TableFrame>
          <thead>
            <tr className="border-b border-[#E9EDE7] bg-[#FAFBF9] text-xs font-semibold uppercase tracking-wide text-[#879289]">
              <th className="px-5 py-4">Crop</th>
              <th className="px-5 py-4">Category</th>
              <th className="px-5 py-4">Season</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <TableRowsSkeleton columns={5} />
            ) : filteredCrops.length === 0 ? (
              <EmptyTableState columns={5} message="No crops found." />
            ) : (
              filteredCrops.map((crop) => (
                <tr
                  key={crop._id || crop.id}
                  className="border-b border-[#EEF1EC] last:border-0"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="size-11 shrink-0 rounded-xl bg-cover bg-center"
                        style={
                          crop.image
                            ? { backgroundImage: `url('${crop.image}')` }
                            : undefined
                        }
                      />
                      <div>
                        <p className="font-semibold text-[#354239]">
                          {crop.name}
                        </p>
                        <p className="mt-0.5 text-xs text-[#879289]">
                          {crop.usedInBatch
                            ? "Used in active batch"
                            : "No active batch"}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-[#59675D]">{crop.category}</td>
                  <td className="px-5 py-4 text-[#59675D]">{crop.season}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${crop.active ? "bg-[#EAF4E8] text-[#397246]" : "bg-[#F1F2F0] text-[#737D75]"}`}
                    >
                      {crop.active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Edit ${crop.name}`}
                        onClick={() => setEditingCrop(crop)}
                      >
                        <Pencil size={16} />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() =>
                          setAdminCropStatus(crop._id, !crop.active)
                            .then((result) => {
                              setCrops((current) =>
                                current.map((item) =>
                                  item._id === crop._id ? result.crop : item,
                                ),
                              );
                              toast.success(
                                result.crop?.active
                                  ? `Your crop ${result.crop.name} is active.`
                                  : `Your crop ${result.crop?.name || crop.name} is inactive.`,
                              );
                            })
                            .catch((error) => toast.error(error.message))
                        }
                        className={`h-8 rounded-full px-3 text-xs font-semibold ${crop.active ? "border-[#CFE2C8] bg-[#EAF4E8] text-[#397246] hover:bg-[#DDEEDB]" : "border-[#D9DDD6] bg-[#F5F6F3] text-[#737D75] hover:bg-[#ECEEEA]"}`}
                      >
                        {crop.active ? "Active" : "Inactive"}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Delete ${crop.name}`}
                        onClick={() => setDeletingCrop(crop)}
                        className="text-[#B84036] hover:text-[#B84036]"
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </TableFrame>
      </section>

      {editingCrop !== undefined ? (
        <CropModal
          crop={editingCrop}
          onClose={() => setEditingCrop(undefined)}
          onSave={saveCrop}
        />
      ) : null}

      <Dialog open={Boolean(deletingCrop)} onOpenChange={(isOpen) => { if (!isOpen) setDeletingCrop(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Are you sure?</DialogTitle>
            <DialogDescription>
              This will permanently delete &ldquo;{deletingCrop?.name}&rdquo; from the crop catalog.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" className="rounded-full" onClick={() => setDeletingCrop(null)}>
              Cancel
            </Button>
            <Button type="button" className="rounded-full bg-[#B84036] text-white hover:bg-[#9C342C]" onClick={deleteCrop}>
              Delete crop
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
