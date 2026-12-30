"use client";

// Let a signed-in member update the profile fields shared by the navbar and dashboard.
import { useState } from "react";
import { Camera, Check, LoaderCircle, UserRound } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { uploadImage } from "@/lib/actions/upload";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ProfileFormSkeleton } from "@/components/shared/loading-skeletons";

// Keep profile inputs aligned with the fields Better Auth stores on the user.
const profileFields = [
  {
    name: "name",
    label: "Full name",
    autoComplete: "name",
    required: true,
  },
  {
    name: "image",
    label: "Photo URL (optional)",
    autoComplete: "url",
    placeholder: "Uploaded to imgbb or paste a https://... link",
  },
  {
    name: "phone",
    label: "Phone number",
    autoComplete: "tel",
  },
  {
    name: "district",
    label: "District",
    autoComplete: "address-level2",
  },
  {
    name: "address",
    label: "Address",
    autoComplete: "street-address",
  },
];

export default function ProfilePage() {
  const { data: session, refetch } = authClient.useSession();
  const user = session?.user;

  // Wait for session data before mounting the editor's initial form state.
  if (!user) {
    return <ProfileFormSkeleton />;
  }

  return <ProfileEditor key={user.id} user={user} refetch={refetch} />;
}

// Keep each account's form state initialized from its loaded Better Auth profile.
function ProfileEditor({ user, refetch }) {
  // Use the role stored on the signed-in user's profile.
  const role = user?.role || "user";

  const [form, setForm] = useState({
    name: user?.name || "",
    image: user?.image || "",
    phone: user?.phone || "",
    district: user?.district || "",
    address: user?.address || "",
    farmName: user?.farmName || "",
  });

  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");

  // Keep the user's unsaved edits local until Better Auth confirms the update.
  const updateField = (event) =>
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));

  // Upload the chosen photo to imgbb and store its hosted URL in the form.
  const handlePhotoUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || isUploading) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file (JPG, PNG, WebP, etc.).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5 MB.");
      return;
    }

    const localPreview = URL.createObjectURL(file);
    setPreviewUrl(localPreview);
    setIsUploading(true);

    try {
      const url = await uploadImage(file);
      if (!url) throw new Error("Image upload failed. Please try again.");
      setForm((current) => ({ ...current, image: url }));
      toast.success("Photo uploaded. Click Save profile to apply.");
    } catch (error) {
      toast.error(error?.message || "Photo upload failed. Please try again.");
    } finally {
      URL.revokeObjectURL(localPreview);
      setPreviewUrl("");
      setIsUploading(false);
    }
  };

  // Save profile details and refresh the session so shared headers use the new values.
  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSaving || isUploading) return;

    if (!form.name.trim()) {
      toast.error("Full name is required.");
      return;
    }

    setIsSaving(true);

    try {
      const { error } = await authClient.updateUser({
        name: form.name.trim(),
        image: form.image.trim() || null,
        phone: form.phone.trim(),
        district: form.district.trim(),
        address: form.address.trim(),
        ...(role === "operator" ? { farmName: form.farmName.trim() } : {}),
      });

      if (error) {
        toast.error(error.message || "Unable to save your profile.");
        return;
      }

      await refetch();
      setPreviewUrl("");
      toast.success("Your profile has been updated.");
    } catch (error) {
      toast.error(error?.message || "Unable to save your profile.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-7">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[#4D8B57]">
          Account settings
        </p>

        <h2 className="text-2xl font-semibold tracking-tight text-[#26332B] sm:text-3xl">
          Your profile
        </h2>

        <p className="mt-2 text-sm leading-6 text-[#68736A]">
          Keep your contact information current across KrishiHaat.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="overflow-hidden rounded-3xl border border-[#E2E8DF] bg-white shadow-[0_4px_20px_rgba(36,91,58,0.035)]"
      >
        <div className="flex flex-col gap-4 border-b border-[#E9EDE7] p-5 sm:flex-row sm:items-center sm:p-7">
          <Avatar className="size-16 shrink-0 border-2 border-[#E2E8DF]">
            {(previewUrl || form.image) ? (
              <AvatarImage
                src={previewUrl || form.image}
                alt={form.name || "Profile photo"}
              />
            ) : null}

            <AvatarFallback className="bg-[#E6EFE2] text-lg font-bold text-[#245B3A]">
              {(form.name || "U")
                .split(/\s+/)
                .map((part) => part[0])
                .slice(0, 2)
                .join("")
                .toUpperCase()}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1">
            <p className="font-semibold text-[#26332B]">Profile photo</p>
            <p className="mt-1 text-xs text-[#879289]">
              Upload a JPG, PNG or WebP (max 5 MB) via imgbb, or paste a public image URL.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <Label
                htmlFor="profile-photo"
                className={`inline-flex h-10 items-center gap-2 rounded-full border border-[#DCE4D8] bg-white px-4 text-sm font-medium text-[#354239] hover:bg-[#F5F7F2] ${
                  isUploading || isSaving
                    ? "cursor-not-allowed opacity-60"
                    : "cursor-pointer"
                }`}
              >
                {isUploading ? (
                  <>
                    <LoaderCircle size={15} className="animate-spin" />
                    Uploading...
                  </>
                ) : (
                  "Upload photo"
                )}
              </Label>
              <input
                id="profile-photo"
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                disabled={isUploading || isSaving}
                className="sr-only"
              />
              {form.image ? (
                <button
                  type="button"
                  disabled={isUploading || isSaving}
                  onClick={() => setForm((current) => ({ ...current, image: "" }))}
                  className="cursor-pointer text-sm text-[#B84036] hover:underline disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Remove photo
                </button>
              ) : null}
            </div>
          </div>

          <span className="ml-auto hidden rounded-xl bg-[#EDF3E8] p-3 text-[#245B3A] sm:block">
            <Camera size={19} />
          </span>
        </div>

        <div className="grid gap-x-5 gap-y-5 p-5 sm:grid-cols-2 sm:p-7">
          {profileFields.map((field) => (
            <div key={field.name} className="space-y-2">
              <Label htmlFor={field.name} className="text-[#354239]">
                {field.label}
              </Label>

              <Input
                id={field.name}
                name={field.name}
                value={form[field.name]}
                onChange={updateField}
                autoComplete={field.autoComplete}
                placeholder={
                  field.placeholder || `Enter ${field.label.toLowerCase()}`
                }
                required={field.required}
                className="h-11 rounded-xl border-[#DCE4D8] bg-[#FCFCFA]"
              />
            </div>
          ))}

          {role === "operator" ? (
            <div className="space-y-2">
              <Label htmlFor="farmName" className="text-[#354239]">
                Farm / group name
              </Label>

              <Input
                id="farmName"
                name="farmName"
                value={form.farmName}
                onChange={updateField}
                autoComplete="organization"
                placeholder="Enter your farm or group name"
                className="h-11 rounded-xl border-[#DCE4D8] bg-[#FCFCFA]"
              />
            </div>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="email" className="text-[#354239]">
              Email address
            </Label>

            <Input
              id="email"
              value={user?.email || ""}
              readOnly
              disabled
              className="h-11 rounded-xl border-[#E2E8DF] bg-[#F5F7F2] text-[#7F8981]"
            />

            <p className="text-xs text-[#929B94]">
              Email cannot be changed here.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="role" className="text-[#354239]">
              Account role
            </Label>

            <div className="flex h-11 items-center gap-2 rounded-xl border border-[#E2E8DF] bg-[#F5F7F2] px-3 text-sm capitalize text-[#7F8981]">
              <UserRound size={16} />
              {role}
              <span className="ml-auto text-xs">Read only</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-[#E9EDE7] bg-[#FCFDFC] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <p className="flex items-center gap-2 text-xs text-[#879289]">
            <Check size={15} className="text-[#4D8B57]" />
            Your role and email stay protected.
          </p>

          <Button
            type="submit"
            disabled={isSaving || isUploading}
            className="h-11 cursor-pointer rounded-full bg-[#245B3A] px-6 text-white hover:bg-[#19482d]"
          >
            {isSaving ? (
              <>
                <LoaderCircle size={16} className="animate-spin" />
                Saving...
              </>
            ) : isUploading ? (
              <>
                <LoaderCircle size={16} className="animate-spin" />
                Uploading photo...
              </>
            ) : (
              "Save profile"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
