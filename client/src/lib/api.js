import { authClient } from "@/lib/auth-client";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const API_URL = API_BASE_URL.replace(/\/+$/, "").endsWith("/api/v1")
  ? API_BASE_URL.replace(/\/+$/, "")
  : `${API_BASE_URL.replace(/\/+$/, "")}/api/v1`;

// Ask Better Auth's JWT plugin for a short-lived token for the current session.
const getAuthToken = async () => {
  try {
    const { data } = await authClient.token();
    return data?.token || "";
  } catch {
    return "";
  }
};

export const apiRequest = async (path, options = {}) => {
  const fetchOptions = { ...options };

  const errorMessage =
    fetchOptions.errorMessage || "The request could not be completed.";

  delete fetchOptions.errorMessage;

  const token = await getAuthToken();

  const response = await fetch(`${API_URL}${path}`, {
    ...fetchOptions,
    credentials: "include",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...fetchOptions.headers,
    },
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(result.message || errorMessage);
  }

  return result;
};
