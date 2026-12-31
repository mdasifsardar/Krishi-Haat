import { getAuth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

const getHandlers = async () => toNextJsHandler(await getAuth());

export const GET = async (...args) => (await getHandlers()).GET(...args);
export const POST = async (...args) => (await getHandlers()).POST(...args);

