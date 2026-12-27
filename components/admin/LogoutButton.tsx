"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { plainButton } from "@/components/admin/styles";
import { adminLogoutAction } from "@/lib/actions/admin-auth";

export function LogoutButton() {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <button
      type="button"
      disabled={isPending}
      className={plainButton}
      onClick={() =>
        startTransition(async () => {
          await adminLogoutAction();
          router.replace("/login");
        })
      }
    >
      <LogOut size={14} aria-hidden />
      ログアウト
    </button>
  );
}
