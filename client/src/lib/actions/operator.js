import { apiRequest } from "@/lib/api";

// Get the signed-in operator's dashboard numbers from the server.
export const getOperatorOverview = async () => {
  return apiRequest("/dashboard/operator/overview", {
    errorMessage: "Could not load operator overview.",
  });
};

// Get active crops for the add-batch form.
export const getActiveCrops = async () => {
  return apiRequest("/batches/crops", {
    errorMessage: "Could not load active crops.",
  });
};

// Get batches posted by the signed-in operator.
export const getMyBatches = async () => {
  return apiRequest("/batches/mine", {
    errorMessage: "Could not load your batches.",
  });
};

// Save a new harvest batch.
export const createBatch = async (values) => {
  return apiRequest("/batches", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(values),
    errorMessage: "Could not save this batch.",
  });
};
