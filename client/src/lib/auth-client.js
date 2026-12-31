import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";

// Share the public registration fields with Better Auth's React client.
export const authClient = createAuthClient({
  baseURL: process.env.BETTER_AUTH_URL,
  fetchOptions: {
    credentials: "include",
  },
  plugins: [
    jwtClient(),
    inferAdditionalFields({
      user: {
        role: { type: "string" },
        phone: { type: "string" },
        district: { type: "string" },
        address: { type: "string" },
        farmName: { type: "string" },
      },
    }),
  ],
});
