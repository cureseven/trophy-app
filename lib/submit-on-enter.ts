import type { KeyboardEvent } from "react";

export function submitOnEnter(e: KeyboardEvent<HTMLInputElement>): void {
  if (e.key === "Enter" && !e.nativeEvent.isComposing) {
    e.currentTarget.form?.requestSubmit();
  }
}
