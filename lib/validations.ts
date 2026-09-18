import { z } from "zod";

export const RESERVED_USERNAMES = new Set([
  "login",
  "signup",
  "settings",
  "trophies",
  "api",
  "admin",
  "icon.svg",
  "favicon.ico",
  "_next",
  "ja",
  "en",
]);

type Translator = {
  bivarianceHack(key: string): string;
}["bivarianceHack"];

function usernameSchema(t: Translator) {
  return z
    .string()
    .trim()
    .min(1, t("usernameRequired"))
    .max(30, t("usernameMax"))
    .regex(/^[a-zA-Z0-9._]+$/, t("usernameFormat"))
    .refine((v) => !RESERVED_USERNAMES.has(v.toLowerCase()), {
      message: t("usernameReserved"),
    });
}

export function createSignUpSchema(t: Translator) {
  return z.object({
    username: usernameSchema(t),
    email: z.string().trim().email(t("emailInvalid")),
    password: z.string().min(8, t("passwordMin8")).max(72, t("passwordMax")),
  });
}

export function createLoginSchema(t: Translator) {
  return z.object({
    identifier: z.string().trim().min(1, t("identifierRequired")),
    password: z.string().min(1, t("passwordRequired")),
  });
}

export function createTrophySchema(t: Translator) {
  return z.object({
    title: z.string().trim().min(1, t("titleRequired")).max(40, t("titleMax40")),
    memo: z.string().trim().max(200, t("memoMax200")).optional().or(z.literal("")),
    achievedAt: z.string().min(1, t("achievedAtRequired")),
    categoryId: z.string().optional().or(z.literal("")),
    newCategoryName: z.string().trim().max(20, t("categoryNameMax20")).optional().or(z.literal("")),
  });
}

export function createGiveTrophySchema(t: Translator) {
  return z.object({
    title: z.string().trim().min(1, t("titleRequired")).max(40, t("titleMax40")),
    memo: z.string().trim().max(200, t("memoMax200")).optional().or(z.literal("")),
  });
}

export function createChangePasswordSchema(t: Translator) {
  return z
    .object({
      currentPassword: z.string().min(1, t("currentPasswordRequired")),
      newPassword: z.string().min(8, t("newPasswordMin8")).max(72, t("passwordMax")),
      newPasswordConfirm: z.string().min(1, t("newPasswordConfirmRequired")),
    })
    .refine((data) => data.newPassword === data.newPasswordConfirm, {
      message: t("passwordMismatch"),
      path: ["newPasswordConfirm"],
    });
}

export type SignUpInput = z.infer<ReturnType<typeof createSignUpSchema>>;
export type LoginInput = z.infer<ReturnType<typeof createLoginSchema>>;
export type TrophyInput = z.infer<ReturnType<typeof createTrophySchema>>;
export type GiveTrophyInput = z.infer<ReturnType<typeof createGiveTrophySchema>>;
export type ChangePasswordInput = z.infer<ReturnType<typeof createChangePasswordSchema>>;
