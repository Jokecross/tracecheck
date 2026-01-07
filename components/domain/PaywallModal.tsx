'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Check, Lock, Shield, Zap, CreditCard } from 'lucide-react';
import { useAppStore, STRIPE_PAYMENT_LINK, TEST_MODE } from '@/lib/store';
import { useRouter } from 'next/navigation';

interface PaywallModalProps {
  isOpen: boolean;
  onClose: () => void;
  lockedCount: number;
}

export function PaywallModal({ isOpen, onClose, lockedCount }: PaywallModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { isLoggedIn, unlockReport } = useAppStore();

  const handleCheckout = () => {
    setIsLoading(true);
    
    // MODE TEST : Skip Stripe et débloque directement
    if (TEST_MODE) {
      unlockReport();
      router.push('/checkout/success');
      return;
    }
    
    // MODE PRODUCTION : Paiement Stripe
    if (!isLoggedIn) {
      // Pas connecté → inscription d'abord
      router.push('/auth/signup?redirect=stripe');
    } else {
      // Connecté → redirection directe vers Stripe
      window.location.href = STRIPE_PAYMENT_LINK;
    }
  };

  const features = [
    'Détails complets des fuites',
    'Sources exactes identifiées',
    'Guide de nettoyage personnalisé',
    'Export PDF inclus',
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-[#0a0a0f] border-white/10 p-0 overflow-hidden">
        {/* Header with gradient */}
        <div className="bg-gradient-to-br from-cyan-500/20 to-emerald-500/20 p-6 border-b border-white/5">
          <DialogHeader>
            <DialogTitle className="text-center text-xl flex items-center justify-center gap-2">
              <Lock className="w-5 h-5 text-cyan-400" />
              Débloque ton rapport
            </DialogTitle>
          </DialogHeader>
          <p className="text-center text-sm text-zinc-400 mt-2">
            {lockedCount} résultat{lockedCount > 1 ? 's' : ''} masqué{lockedCount > 1 ? 's' : ''} • Paiement unique
          </p>
        </div>

        <div className="p-6">
          {/* Price */}
          <div className="text-center mb-6">
            <div className="flex items-center justify-center gap-3">
              <span className="text-2xl text-zinc-500 line-through">9.99€</span>
              <div className="text-5xl font-bold text-white">
                4.99<span className="text-2xl text-zinc-400">€</span>
              </div>
              <span className="bg-emerald-500/20 text-emerald-400 text-xs font-bold px-2 py-1 rounded-full">
                -50%
              </span>
            </div>
            <p className="text-sm text-zinc-500 mt-2">Paiement unique • Accès immédiat</p>
          </div>

          {/* Features */}
          <div className="space-y-3 mb-6">
            {features.map((feature, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center">
                  <Check className="w-3 h-3 text-emerald-400" />
                </div>
                <span className="text-sm text-zinc-300">{feature}</span>
              </div>
            ))}
          </div>

          {/* CTA */}
          <Button
            onClick={handleCheckout}
            disabled={isLoading}
            className="w-full h-14 text-lg bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-black font-bold shadow-lg shadow-cyan-500/20"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                Redirection...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                Payer 4.99€
              </span>
            )}
          </Button>

          {/* Trust badges */}
          <div className="flex items-center justify-center gap-4 mt-4 text-xs text-zinc-500">
            <span className="flex items-center gap-1">
              <Shield className="w-3 h-3" />
              Paiement sécurisé
            </span>
            <span className="flex items-center gap-1">
              <Zap className="w-3 h-3" />
              Accès immédiat
            </span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
