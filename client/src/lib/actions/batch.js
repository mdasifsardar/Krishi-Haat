import { apiRequest } from "@/lib/api";

// Get one harvest batch from the database.
export const getBatchById = async (batchId) => {
  return apiRequest(`/batches/${batchId}`, {
    errorMessage: "Could not load this batch.",
  });
};
