// Upload an image directly to imgbb and return the hosted URL.
export const uploadImage = async (file) => {
  const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
  if (!apiKey) {
    throw new Error("IMGBB API key is missing. Add NEXT_PUBLIC_IMGBB_API_KEY to client/.env.");
  }

  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
    method: "POST",
    body: formData,
  });
  const result = await response.json().catch(() => ({}));

  if (!response.ok || !result?.success) {
    const imgbbMessage = result?.error?.message || "";

    // Error 103 from imgbb means the key itself is blocked on imgbb's side.
    if (imgbbMessage.includes("forbidden")) {
      throw new Error(
        "imgbb blocked the current API key. Replace NEXT_PUBLIC_IMGBB_API_KEY in client/.env with a valid key from api.imgbb.com and restart the client.",
      );
    }

    throw new Error(imgbbMessage || "Image upload failed. Please try another image.");
  }

  return result.data?.display_url || result.data?.url;
};
