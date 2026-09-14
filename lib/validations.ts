import { z } from "zod";

export const signUpSchema = z.object({
  username: z.string().trim().min(1, "ユーザー名を入力してください").max(30, "30文字以内で入力してください"),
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

export type SignUpInput = z.infer<typeof signUpSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type TrophyInput = z.infer<typeof trophySchema>;
