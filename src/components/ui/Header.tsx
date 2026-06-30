"use client";

import { useSession, signIn, signOut } from "next-auth/react";
import Link from "next/link";

export function Header() {
  const { data: session, status } = useSession();
  const isAuth = status === "authenticated";

  return (
    <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur sticky top-0 z-50">
      <div className="max-w-6xl mx-auto flex items-center justify-between px-4 h-14">
        <div className="flex items-center gap-6">
          <Link href="/" className="font-bold text-lg">
            Mathe-App
          </Link>
          {isAuth && (
            <nav className="flex items-center gap-4 text-sm">
              <Link
                href="/upload"
                className="text-slate-400 hover:text-white transition-colors"
              >
                Upload
              </Link>
              <Link
                href="/learn"
                className="text-slate-400 hover:text-white transition-colors"
              >
                Lernen
              </Link>
              <Link
                href="/exam"
                className="text-slate-400 hover:text-white transition-colors"
              >
                Klausuren
              </Link>
            </nav>
          )}
        </div>

        <div className="flex items-center gap-3">
          {isAuth ? (
            <div className="flex items-center gap-3">
              {session.user?.image && (
                <img
                  src={session.user.image}
                  alt=""
                  className="w-7 h-7 rounded-full"
                />
              )}
              <span className="text-sm text-slate-400">
                {session.user?.name}
              </span>
              <button
                onClick={() => signOut()}
                className="text-sm text-slate-500 hover:text-white"
              >
                Abmelden
              </button>
            </div>
          ) : (
            <button
              onClick={() => signIn("github")}
              className="text-sm px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
            >
              Anmelden
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
