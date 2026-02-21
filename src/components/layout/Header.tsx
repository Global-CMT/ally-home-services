"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";

export function Header() {
  const { data: session, status } = useSession();

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-display text-xl font-semibold text-ally-primary">
          Ally Home Services
        </Link>
        <nav className="flex items-center gap-4">
          <Link href="/#services" className="text-sm text-gray-600 hover:text-ally-primary">
            Services
          </Link>
          <Link href="/how-it-works" className="text-sm text-gray-600 hover:text-ally-primary">
            How it works
          </Link>
          {status === "loading" ? (
            <span className="text-sm text-gray-400">...</span>
          ) : session ? (
            <>
              {(session.user as { role?: string })?.role === "VENDOR" && (
                <Link href="/vendor/dashboard" className="text-sm text-gray-600 hover:text-ally-primary">
                  Dashboard
                </Link>
              )}
              {(session.user as { role?: string })?.role === "ADMIN" && (
                <Link href="/admin" className="text-sm text-gray-600 hover:text-ally-primary">
                  Admin
                </Link>
              )}
              <Link href="/account">
                <Button variant="ghost" size="sm">Account</Button>
              </Link>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">Log in</Button>
              </Link>
              <Link href="/vendor/apply">
                <Button variant="secondary" size="sm">Become a Pro</Button>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
