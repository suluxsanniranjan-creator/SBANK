"use client";

import { LogOut } from "lucide-react";
import { signOutAction } from "@/app/(app)/actions";

export function SignOutButton() {
  return (
    <form action={signOutAction}>
      <button
        type="submit"
        className="focus-ring flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
      >
        <LogOut size={16} />
        Sign out
      </button>
    </form>
  );
}
