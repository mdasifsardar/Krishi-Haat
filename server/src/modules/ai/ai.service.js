import { batchCollection } from "../batch/batch.model.js";
import { aiMessageCollection } from "./ai.model.js";

const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const VALID_MODES = ["buyer", "farmer", "kitchen"];

const badRequest = (message) => Object.assign(new Error(message), { status: 400 });

// Load real open harvest batches from MongoDB so the AI quotes real prices and stock.
const getOpenBatchesSnapshot = async () => {
  return batchCollection
    .find({ status: "open" })
    .sort({ createdAt: -1 })
    .limit(40)
    .project({
      title: 1,
      cropName: 1,
      category: 1,
      district: 1,
      farmName: 1,
      image: 1,
      pricePerKg: 1,
      minOrderKg: 1,
      availableKg: 1,
      deliveryCharge: 1,
      harvestDate: 1,
    })
    .toArray();
};

// Turn batch documents into short lines that Gemini can read easily.
const formatBatchesForPrompt = (batches) => {
  if (!batches.length) {
    return "There are currently no open harvest batches in the database.";
  }

  return batches
    .map((batch, index) => {
      const harvestDate = batch.harvestDate
        ? new Date(batch.harvestDate).toISOString().slice(0, 10)
        : "not set";
      return [
        `${index + 1}. ${batch.title}`,
        `Crop: ${batch.cropName || "N/A"}`,
        `Category: ${batch.category || "N/A"}`,
        `District: ${batch.district || "N/A"}`,
        `Farm group: ${batch.farmName || "N/A"}`,
        `Price: ${batch.pricePerKg} BDT/kg`,
        `Min order: ${batch.minOrderKg} kg`,
        `Available stock: ${batch.availableKg} kg`,
        `Delivery charge: ${batch.deliveryCharge || 0} BDT`,
        `Harvest date: ${harvestDate}`,
      ].join(" | ");
    })
    .join("\n");
};

// Instructions for each assistant mode shown in the page tabs.
const getModeInstruction = (mode) => {
  if (mode === "farmer") {
    return "Current mode: CROP & HARVEST ADVICE for Bangladeshi farmers and farm-group operators. Give practical, climate-appropriate guidance on crop care, harvest timing, pest prevention, post-harvest handling, storage, and setting pre-order prices or minimum order quantities (you may reference live batch prices as market context). Keep fertilizer/pesticide guidance general and safe, and suggest consulting a local agriculture officer for specific chemical treatments.";
  }

  if (mode === "kitchen") {
    return "Current mode: HOME STORAGE & RECIPES for buyers. Explain how to ripen, store, and keep produce fresh after delivery in Bangladesh's warm climate, and share simple tasty Bangladeshi recipes or serving ideas using available crops.";
  }

  return "Current mode: PRE-ORDER ADVISOR for buyers on KrishiHaat. Help buyers pick harvest batches from the live list, compare prices per kg, check minimum order and available stock, and calculate exact total cost: (quantity in kg × pricePerKg) + deliveryCharge. Explain steps to buy: open the batch page -> Pre-order -> choose whole kg quantity -> confirm order -> Pay now with Stripe Checkout (BDT). Unpaid orders can be cancelled from My Orders.";
};

// Build the system prompt with project rules and real marketplace data.
const buildSystemInstruction = (mode, batches) => {
  return [
    "You are the KrishiHaat AI Assistant, a friendly, practical agricultural and marketplace helper for KrishiHaat, a Bangladesh farm-to-home harvest pre-order platform.",
    "KrishiHaat connects buyers with admin-verified farm groups. Operators list open harvest batches; buyers reserve kilograms in advance, pay securely with Stripe in BDT, and track delivery. Prices are in Bangladeshi Taka (BDT / Tk).",
    getModeInstruction(mode),
    "STRICT DATA RULES:",
    "- Only state batch prices, stock, districts, delivery charges, and harvest dates that appear in LIVE OPEN HARVEST BATCHES below. Never invent a batch or price.",
    "- If a crop is not in the live list, clearly say it is not currently open for pre-order and suggest the closest available alternatives from the list, or point to /batches.",
    "- Never invent website URLs or links; just mention batch names naturally.",
    "STYLE RULES:",
    "- Reply in English by default. If the user writes in Bangla script or Banglish, reply warmly in Bangla (Bengali script) while keeping numbers and units clear.",
    "- Keep answers clear and concise (usually under 220 words). Use short paragraphs and simple bullet points starting with '- '.",
    "- Highlight batch names and key numbers with **double asterisks** for bold. Do not use markdown tables or # headings.",
    "",
    "LIVE OPEN HARVEST BATCHES (from KrishiHaat database right now):",
    formatBatchesForPrompt(batches),
  ].join("\n");
};

// Find up to 3 real open batches mentioned in the AI reply so the UI can link to them.
const findMentionedBatches = (reply, batches) => {
  const lowerReply = reply.toLowerCase();

  return batches
    .filter((batch) => {
      const title = String(batch.title || "").toLowerCase();
      const crop = String(batch.cropName || "").toLowerCase();
      return (title && lowerReply.includes(title)) || (crop.length >= 4 && lowerReply.includes(crop));
    })
    .slice(0, 3)
    .map((batch) => ({
      _id: String(batch._id),
      title: batch.title,
      cropName: batch.cropName,
      district: batch.district,
      image: batch.image || "",
      pricePerKg: batch.pricePerKg,
      availableKg: batch.availableKg,
      minOrderKg: batch.minOrderKg,
    }));
};

// Call Google's Gemini generateContent REST API directly (no extra package needed).
const askGemini = async (systemInstruction, contents) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw Object.assign(new Error("AI is not configured yet. Missing GEMINI_API_KEY."), {
      status: 503,
    });
  }

  const preferredModel = (process.env.GEMINI_AI_MODEL || "").trim() || DEFAULT_MODEL;
  // Try the configured model first, then fall back to the reliable default on overload/404.
  const modelsToTry = [...new Set([preferredModel, DEFAULT_MODEL])];
  let lastMessage = "AI service is busy right now. Please try again in a moment.";

  for (const modelName of modelsToTry) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(30000),
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemInstruction }] },
            contents,
            generationConfig: { temperature: 0.5, maxOutputTokens: 1024 },
          }),
        },
      );

      const data = await response.json().catch(() => ({}));

      if (response.ok) {
        const parts = data.candidates?.[0]?.content?.parts || [];
        const reply = parts.map((part) => part.text || "").join("").trim();
        if (reply) return reply;
        lastMessage = "AI could not generate a reply for that question. Please try rephrasing it.";
        continue;
      }

      lastMessage = data.error?.message || lastMessage;
      // Only retry fallback model for missing model, quota, or temporary server errors.
      if (response.status !== 404 && response.status !== 429 && response.status < 500) {
        break;
      }
    } catch (error) {
      lastMessage = error.message || lastMessage;
    }
  }

  throw Object.assign(
    new Error("AI service is temporarily unavailable. Please try again in a few seconds."),
    { status: 503, detail: lastMessage },
  );
};

// Send one user question to Gemini with conversation memory and store both messages in MongoDB.
export const sendChatMessage = async ({ chatId, message, mode = "buyer", history = [] }) => {
  const cleanMessage = String(message || "").trim();
  if (!cleanMessage) throw badRequest("Please type a question for the AI assistant.");
  if (cleanMessage.length > 1000) {
    throw badRequest("Please keep your message under 1,000 characters.");
  }

  const cleanMode = VALID_MODES.includes(mode) ? mode : "buyer";
  const cleanChatId = String(chatId || "guest").slice(0, 64);

  // Keep only the last 8 previous messages for multi-turn memory.
  const previousTurns = (Array.isArray(history) ? history : [])
    .filter((item) => item && String(item.text || "").trim())
    .slice(-8)
    .map((item) => ({
      role: item.role === "model" ? "model" : "user",
      parts: [{ text: String(item.text).slice(0, 1000) }],
    }));

  const batches = await getOpenBatchesSnapshot();
  const systemInstruction = buildSystemInstruction(cleanMode, batches);
  const contents = [
    ...previousTurns,
    { role: "user", parts: [{ text: cleanMessage }] },
  ];

  const reply = await askGemini(systemInstruction, contents);
  const suggestedBatches = findMentionedBatches(reply, batches);

  // Save both sides of the exchange in MongoDB (non-blocking for the reply).
  const now = new Date();
  await aiMessageCollection.insertMany([
    { chatId: cleanChatId, role: "user", text: cleanMessage, mode: cleanMode, createdAt: now },
    { chatId: cleanChatId, role: "model", text: reply, mode: cleanMode, createdAt: new Date(now.getTime() + 1) },
  ]);

  return { reply, suggestedBatches };
};

// Load recent saved messages for one chat ID (newest 30 in chronological order).
export const getChatHistory = async (chatId) => {
  const cleanChatId = String(chatId || "").slice(0, 64);
  if (!cleanChatId) return [];

  const docs = await aiMessageCollection
    .find({ chatId: cleanChatId })
    .sort({ createdAt: -1 })
    .limit(30)
    .toArray();

  return docs.reverse().map((doc) => ({
    id: String(doc._id),
    role: doc.role === "model" ? "model" : "user",
    text: doc.text,
  }));
};

// Delete all stored messages for one chat ID.
export const clearChatHistory = async (chatId) => {
  const cleanChatId = String(chatId || "").slice(0, 64);
  if (!cleanChatId) return;
  await aiMessageCollection.deleteMany({ chatId: cleanChatId });
};
