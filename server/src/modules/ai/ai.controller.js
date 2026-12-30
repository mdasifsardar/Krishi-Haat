import {
  clearChatHistory,
  getChatHistory,
  sendChatMessage,
} from "./ai.service.js";

// Handle POST /api/v1/ai/chat — send a user message and return Gemini's reply.
export const postChat = async (req, res) => {
  try {
    const { chatId, message, mode, history } = req.body || {};
    const result = await sendChatMessage({ chatId, message, mode, history });
    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    if (error.detail) {
      console.error("Gemini error:", error.detail);
    }
    return res.status(error.status || 500).json({
      success: false,
      message: error.message || "Could not get an AI response.",
    });
  }
};

// Handle GET /api/v1/ai/history/:chatId — return saved messages for one chat.
export const getHistory = async (req, res) => {
  try {
    const messages = await getChatHistory(req.params.chatId);
    return res.status(200).json({ success: true, messages });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Could not load chat history.",
    });
  }
};

// Handle DELETE /api/v1/ai/history/:chatId — clear saved messages for one chat.
export const deleteHistory = async (req, res) => {
  try {
    await clearChatHistory(req.params.chatId);
    return res.status(200).json({ success: true });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Could not clear chat history.",
    });
  }
};
