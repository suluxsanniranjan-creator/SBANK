"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { SidebarNav } from "./sidebar-nav";
import { GlobalSearchBox } from "./global-search-box";
import { SignOutButton } from "./sign-out-button";
import { ThemeToggle } from "@/components/theme-toggle";

export function AppShell({
  isAdmin,
  userName,
  userEmail,
  children,
}: {
  isAdmin: boolean;
  userName: string;
  userEmail: string;
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const initials = userName
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="flex min-h-screen">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 flex-none flex-col border-r border-border bg-surface lg:flex">
        <div className="flex h-16 items-center gap-2 border-b border-border px-5">
          <span className="flex size-8 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground">
            S
          </span>
          <span className="text-lg font-semibold tracking-tight">SBank</span>
        </div>
        <SidebarNav isAdmin={isAdmin} />
        <div className="border-t border-border p-3">
          <div className="flex items-center gap-2 rounded-lg px-2 py-2">
            <span className="flex size-8 flex-none items-center justify-center rounded-full bg-accent-tint text-xs font-semibold text-accent">
              {initials || "U"}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{userName}</p>
              <p className="truncate text-xs text-muted-foreground">{userEmail}</p>
            </div>
          </div>
          <SignOutButton />
        </div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative flex w-72 flex-col bg-surface animate-fade-in">
            <div className="flex h-16 items-center justify-between border-b border-border px-5">
              <Link href="/dashboard" className="flex items-center gap-2">
                <span className="flex size-8 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground">
                  S
                </span>
                <span className="text-lg font-semibold tracking-tight">SBank</span>
              </Link>
              <button
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="focus-ring rounded-lg p-1.5 text-muted-foreground hover:bg-surface-muted"
              >
                <X size={18} />
              </button>
            </div>
            <SidebarNav isAdmin={isAdmin} onNavigate={() => setMobileOpen(false)} />
            <div className="border-t border-border p-3">
              <SignOutButton />
            </div>
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 flex-none items-center gap-3 border-b border-border bg-surface/90 px-4 backdrop-blur lg:px-6">
          <button
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="focus-ring rounded-lg p-1.5 text-muted-foreground hover:bg-surface-muted lg:hidden"
          >
            <Menu size={20} />
          </button>
          <div className="hidden flex-1 sm:block">
            <GlobalSearchBox />
          </div>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
          </div>
        </header>
        <main className="flex-1 px-4 py-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
