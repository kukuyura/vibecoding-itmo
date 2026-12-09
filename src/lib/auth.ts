import { betterAuth } from "better-auth";
import { getSqlite } from "./sqlite";

export const USER_ROLES = ["parent", "staff"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export function isUserRole(value: unknown): value is UserRole {
  return value === "parent" || value === "staff";
}

export const auth = betterAuth({
  database: getSqlite(),
  baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
  secret:
    process.env.BETTER_AUTH_SECRET ??
    "uchebny-sekret-ne-dlya-prodakshena-v2",
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    disableSignUp: false,
  },
  user: {
    additionalFields: {
      role: {
        type: ["parent", "staff"],
        required: false,
        defaultValue: "parent",
        input: false,
      },
    },
  },
});

export type SessionUser = typeof auth.$Infer.Session.user & {
  role?: UserRole | null;
};
