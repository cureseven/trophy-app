type LogStyle = { label: string; className: string };

const danger = "bg-red-50 text-red-600";
const notice = "bg-background-alt text-accent-strong";
const neutral = "bg-background text-foreground-soft";

const LOG_STYLES: Record<string, LogStyle> = {
  "user.delete": { label: "ユーザー削除", className: danger },
  "trophy.hide": { label: "非公開にした", className: danger },
  "trophy.unhide": { label: "制限を解除", className: neutral },
  "passkey.add": { label: "パスキー追加", className: notice },
  "passkey.delete": { label: "パスキー削除", className: danger },
  "setup-link.create": { label: "登録リンク発行", className: neutral },
};

export const logStyle = (action: string): LogStyle => LOG_STYLES[action] ?? { label: action, className: neutral };
