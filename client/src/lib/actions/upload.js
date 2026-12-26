// Upload an image directly to imgbb and return the hosted URL.
export const uploadImage = async (file) => {
  const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
  if (!apiKey) throw new Error("IMGBB API key is missing.");

  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
    method: "POST",
    body: formData,
  });
  const result = await response.json().catch(() => ({}));

  if (!response.ok || !result?.success) {
    throw new Error(result?.error?.message || "Image upload failed.");
  }

  return result.data?.display_url || result.data?.url;
};
