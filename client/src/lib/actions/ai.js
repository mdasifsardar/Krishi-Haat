import { apiRequest } from "@/lib/api";

// Send a question to the KrishiHaat AI assistant (Express / Gemini).
export const sendAIMessage = async ({ message, mode, history, chatId }) => {
  return apiRequest("/ai/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, mode, history, chatId }),
    errorMessage: "Could not get a response from the AI assistant.",
  });
};

// Load previously saved messages for this browser's chat ID.
export const getAIChatHistory = async (chatId) => {
  return apiRequest(`/ai/history/${encodeURIComponent(chatId)}`, {
    errorMessage: "Could not load previous chat messages.",
  });
};

// Clear saved messages for this browser's chat ID.
export const clearAIChatHistory = async (chatId) => {
  return apiRequest(`/ai/history/${encodeURIComponent(chatId)}`, {
    method: "DELETE",
    errorMessage: "Could not clear chat history.",
  });
};
