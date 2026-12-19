// Share the API base URL with operator dashboard requests.
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

// Fetch the signed-in operator's own aggregated dashboard metrics.
export const getOperatorOverview = async ({ signal } = {}) => {
  const response = await fetch(`${API_BASE_URL}/dashboard/operator/overview`, {
    credentials: "include",
    signal,
  });
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Could not load operator overview.");
  }

  return result;
};
