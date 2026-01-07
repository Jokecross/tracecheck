'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/shared/Logo';
import { useAppStore } from '@/lib/store';
import { User } from 'lucide-react';

export function Header() {
  const { isLoggedIn, userEmail, hasScanned, isUnlocked } = useAppStore();

  // Afficher le profil si connecté OU si rapport débloqué
  const showProfile = isLoggedIn || isUnlocked;

  return (
    <header className="sticky top-0 z-50 glass border-b border-white/5">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-1.5 group">
          <Logo size={28} />
          <span className="font-bold text-lg tracking-tight">
            Trace<span className="text-cyan-400">Check</span>
          </span>
        </Link>

        {/* CTA + Account */}
        <div className="flex items-center gap-3">
          {!hasScanned && (
            <Link href="/scan">
              <Button className="bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-black font-semibold px-5 shadow-lg shadow-cyan-500/20">
                Analyser
              </Button>
            </Link>
          )}
          {showProfile && (
            <Link href="/account">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cyan-500/20 to-emerald-500/20 border border-white/10 flex items-center justify-center hover:border-cyan-500/50 transition-colors cursor-pointer">
                {userEmail ? (
                  <span className="text-xs font-bold text-cyan-400">
                    {userEmail.slice(0, 2).toUpperCase()}
                  </span>
                ) : (
                  <User className="w-4 h-4 text-cyan-400" />
                )}
              </div>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
