import type { ReactNode } from "react";
import { AppHeader } from "@/components/AppHeader";

export default function AuthenticatedLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <AppHeader />
      {children}
    </>
  );
}
