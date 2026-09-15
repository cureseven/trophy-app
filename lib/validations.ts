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
]);

const usernameSchema = z
  .string()
  .trim()
  .min(1, "ユーザーIDを入力してください")
  .max(30, "30文字以内で入力してください")
  .regex(/^[a-zA-Z0-9._]+$/, "半角英数字・ピリオド・アンダースコアのみ使えます")
  .refine((v) => !RESERVED_USERNAMES.has(v.toLowerCase()), {
    message: "このユーザーIDは使用できません",
  });

export const signUpSchema = z.object({
  username: usernameSchema,
  email: z.string().trim().email("メールアドレスの形式が正しくありません"),
  password: z.string().min(8, "パスワードは8文字以上にしてください").max(72, "パスワードが長すぎます"),
});

export const loginSchema = z.object({
  email: z.string().trim().email("メールアドレスの形式が正しくありません"),
  password: z.string().min(1, "パスワードを入力してください"),
});

export const trophySchema = z.object({
  title: z.string().trim().min(1, "タイトルを入力してください").max(40, "40文字以内で入力してください"),
  memo: z.string().trim().max(200, "200文字以内で入力してください").optional().or(z.literal("")),
  achievedAt: z.string().min(1, "日付を選択してください"),
  categoryId: z.string().optional().or(z.literal("")),
  newCategoryName: z.string().trim().max(20, "20文字以内で入力してください").optional().or(z.literal("")),
});

export const giveTrophySchema = z.object({
  title: z.string().trim().min(1, "タイトルを入力してください").max(40, "40文字以内で入力してください"),
  memo: z.string().trim().max(200, "200文字以内で入力してください").optional().or(z.literal("")),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "現在のパスワードを入力してください"),
    newPassword: z.string().min(8, "新しいパスワードは8文字以上にしてください").max(72, "パスワードが長すぎます"),
    newPasswordConfirm: z.string().min(1, "確認用パスワードを入力してください"),
  })
  .refine((data) => data.newPassword === data.newPasswordConfirm, {
    message: "新しいパスワードが一致しません",
    path: ["newPasswordConfirm"],
  });

export type SignUpInput = z.infer<typeof signUpSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type TrophyInput = z.infer<typeof trophySchema>;
export type GiveTrophyInput = z.infer<typeof giveTrophySchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
