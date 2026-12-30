import { db } from "../../config/db.js";

// Stores AI assistant conversation messages so chats survive page refreshes.
export const aiMessageCollection = db.collection("ai_messages");
