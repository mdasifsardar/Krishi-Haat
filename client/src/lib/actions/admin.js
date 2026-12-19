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
