import { apiRequest } from "@/lib/api";

// Get the signed-in operator's dashboard numbers from the server.
export const getOperatorOverview = async () => {
  return apiRequest("/dashboard/operator/overview", {
    errorMessage: "Could not load operator overview.",
  });
};
