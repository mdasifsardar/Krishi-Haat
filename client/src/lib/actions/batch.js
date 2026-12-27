import { apiRequest } from "@/lib/api";

// Get open harvest batches for the public marketplace.
export const getPublicBatches = async (query = {}) => {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  });
  const suffix = params.toString() ? `?${params.toString()}` : "";
  return apiRequest(`/batches${suffix}`, {
    errorMessage: "Could not load harvest batches.",
  });
};

// Get one harvest batch from the database.
export const getBatchById = async (batchId) => {
  return apiRequest(`/batches/${batchId}`, {
    errorMessage: "Could not load this batch.",
  });
};
