import { apiRequest } from "@/lib/api";

// Get the signed-in buyer's dashboard numbers from the server.
export const getUserOverview = async () => {
  return apiRequest("/dashboard/user/overview", {
    errorMessage: "Could not load your overview.",
  });
};
