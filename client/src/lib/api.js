// Keep the API server address in one place for every request.
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
// Add the version path unless the environment variable already includes it.
const API_URL = API_BASE_URL.endsWith("/api/v1")
  ? API_BASE_URL
  : `${API_BASE_URL}/api/v1`;

// Send a request, read its JSON response, and show a useful error if it fails.
export const apiRequest = async (path, options = {}) => {
  // Keep the custom message out of the options sent to fetch.
  const fetchOptions = { ...options };
  const errorMessage =
    fetchOptions.errorMessage || "The request could not be completed.";
  delete fetchOptions.errorMessage;

  const response = await fetch(`${API_URL}${path}`, {
    credentials: "include",
    ...fetchOptions,
  });

  // Some server errors may not include JSON, so use an empty object as a fallback.
  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(result.message || errorMessage);
  }

  return result;
};
