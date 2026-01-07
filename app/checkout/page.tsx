'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { STRIPE_PAYMENT_LINK, TEST_MODE, useAppStore } from '@/lib/store';

export default function CheckoutPage() {
  const router = useRouter();
  const { unlockReport } = useAppStore();

  useEffect(() => {
    // MODE TEST : Skip Stripe et débloque directement
    if (TEST_MODE) {
      unlockReport();
      router.push('/checkout/success');
      return;
    }
    
    // MODE PRODUCTION : Redirection automatique vers Stripe
    window.location.href = STRIPE_PAYMENT_LINK;
  }, [router, unlockReport]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
      <p className="text-zinc-400">
        {TEST_MODE ? 'Déblocage en cours...' : 'Redirection vers le paiement sécurisé...'}
      </p>
    </div>
  );
}
