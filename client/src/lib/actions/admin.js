// Share the server API base URL across administrator requests.
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
const ADMIN_API_URL = `${API_BASE_URL}/users`;

// Read an API response and surface the server's error message when available.
const readAdminResponse = async (response, fallbackMessage) => {
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || fallbackMessage);
  }

  return result;
};

// Fetch administrator users with an optional role filter.
export const getAdminUsers = async ({ role = "all", signal } = {}) => {
  const query = role === "all" ? "" : `?role=${encodeURIComponent(role)}`;
  const response = await fetch(`${ADMIN_API_URL}${query}`, {
    credentials: "include",
    signal,
  });

  return readAdminResponse(response, "Could not load users.");
};

// Update verification status for an operator account.
export const updateOperatorVerification = async (userId, isVerified) => {
  const response = await fetch(`${ADMIN_API_URL}/${userId}/verification`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ isVerified }),
  });

  return readAdminResponse(response, "Could not update operator verification.");
};

// Fetch administrator dashboard metrics calculated by MongoDB aggregations.
export const getAdminOverview = async ({ signal } = {}) => {
  const response = await fetch(`${API_BASE_URL}/dashboard/admin/overview`, {
    credentials: "include",
    signal,
  });

  return readAdminResponse(response, "Could not load administrator overview.");
};

