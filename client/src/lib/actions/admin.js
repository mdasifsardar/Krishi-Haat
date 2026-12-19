// Use the shared helper to send requests to the server.
import { apiRequest } from "@/lib/api";

// Get every user, or only users with the selected role.
export const getAdminUsers = async (role = "all") => {
  const url = role === "all" ? "/users" : `/users?role=${encodeURIComponent(role)}`;

  // The server returns the users or an error message.
  return apiRequest(url, { errorMessage: "Could not load users." });
};

// Tell the server to verify or unverify an operator account.
export const updateOperatorVerification = async (userId, isVerified) => {
  // Send the new verification value for this operator.
  return apiRequest(`/users/${userId}/verification`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ isVerified }),
    errorMessage: "Could not update operator verification.",
  });
};

// Get the numbers and chart data shown on the admin overview page.
export const getAdminOverview = async () => {
  return apiRequest("/dashboard/admin/overview", {
    errorMessage: "Could not load administrator overview.",
  });
};

// Get the crop records used by the admin catalog.
export const getAdminCrops = async () => apiRequest("/admin/crops", { errorMessage: "Could not load crops." });
// Create a crop record.
export const createAdminCrop = async (crop) => apiRequest("/admin/crops", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(crop), errorMessage: "Could not add crop." });
// Update an existing crop record.
export const editAdminCrop = async (id, crop) => apiRequest(`/admin/crops/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(crop), errorMessage: "Could not update crop." });
// Activate or deactivate a crop.
export const setAdminCropStatus = async (id, active) => apiRequest(`/admin/crops/${id}/status`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ active }), errorMessage: "Could not update crop status." });
// Delete a crop only when the server confirms that no batch uses it.
export const deleteAdminCrop = async (id) => apiRequest(`/admin/crops/${id}`, { method: "DELETE", errorMessage: "Could not delete crop." });
// Load all harvest batches.
export const getAdminBatches = async () => apiRequest("/admin/batches", { errorMessage: "Could not load batches." });
// Load payment history.
export const getAdminTransactions = async () => apiRequest("/admin/transactions", { errorMessage: "Could not load transactions." });
