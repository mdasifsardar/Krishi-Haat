import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

// Keep Better Auth connected to the project's MongoDB database.
const client = new MongoClient(process.env.DB_URL);
const db = client.db("krishi-haat");

export const auth = betterAuth({
  // Store selectable roles and the profile fields collected on registration.
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: true,
        defaultValue: "user",
      },
      phone: { type: "string", required: false },
      district: { type: "string", required: false },
      address: { type: "string", required: false },
      farmName: { type: "string", required: false },
      isVerified: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
    },
  },

  // Validate passwords and normalize registration roles on the server.
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") return;

      const body = ctx.body ?? {};
      const password = typeof body.password === "string" ? body.password : "";

      if (
        password.length < 6 ||
        !/[A-Z]/.test(password) ||
        !/[a-z]/.test(password)
      ) {
        throw new APIError("BAD_REQUEST", {
          message:
            "Password must have 6 characters, one uppercase letter, and one lowercase letter.",
        });
      }

      // Allow only the two public roles; every unexpected value becomes a buyer.
      const allowedRoles = ["user", "operator"];
      const role = allowedRoles.includes(body.role) ? body.role : "user";
      const farmName =
        typeof body.farmName === "string" ? body.farmName.trim() : "";

      if (role === "operator" && !farmName) {
        throw new APIError("BAD_REQUEST", {
          message: "Farm or group name is required for operator accounts.",
        });
      }

      return {
        context: {
          ...ctx,
          body: {
            ...body,
            role,
            farmName: role === "operator" ? farmName : "",
          },
        },
      };
    }),
  },

  // Force safe defaults at account creation and block users from editing protected role fields.
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const allowedRoles = ["user", "operator"];
          const role = allowedRoles.includes(user.role) ? user.role : "user";
          const farmName =
            typeof user.farmName === "string" ? user.farmName.trim() : "";

          return {
            data: {
              ...user,
              role,
              farmName: role === "operator" ? farmName : "",
              isVerified: false,
            },
          };
        },
      },
      update: {
        before: async (userData) => {
          // Keep role assignment and operator verification under server control.
          const safeUserData = { ...userData };
          delete safeUserData.role;
          delete safeUserData.isVerified;
          return { data: safeUserData };
        },
      },
    },
  },

  // Let Better Auth enforce the same minimum length used by the registration form.
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    maxPasswordLength: 128,
  },

  // Persist Better Auth's users, sessions, accounts, and verification records in MongoDB.
  database: mongodbAdapter(db, {
    client,
  }),
});
