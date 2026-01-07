'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Download, ArrowRight, Sparkles } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { motion } from 'framer-motion';
import Link from 'next/link';
import confetti from 'canvas-confetti';

export default function SuccessPage() {
  const { searchQuery, purchases, unlockReport, isUnlocked } = useAppStore();
  const [showConfetti, setShowConfetti] = useState(false);
  
  const latestPurchase = purchases[purchases.length - 1];

  // Débloquer le rapport automatiquement quand on arrive sur cette page
  useEffect(() => {
    if (!isUnlocked) {
      unlockReport();
    }
  }, [isUnlocked, unlockReport]);

  useEffect(() => {
    if (!showConfetti) {
      setShowConfetti(true);
      
      const duration = 3000;
      const end = Date.now() + duration;

      const frame = () => {
        confetti({
          particleCount: 3,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ['#06b6d4', '#10b981', '#f97316'],
        });
        confetti({
          particleCount: 3,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ['#06b6d4', '#10b981', '#f97316'],
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      };
      
      frame();
    }
  }, [showConfetti]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", duration: 0.6 }}
          className="mb-8"
        >
          <div className="relative inline-block">
            <div className="absolute inset-0 bg-emerald-500/20 rounded-full blur-2xl" />
            <div className="relative w-24 h-24 mx-auto bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-12 h-12 text-emerald-400" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h1 className="text-3xl font-bold mb-2">Paiement réussi !</h1>
          <p className="text-zinc-400 mb-8">
            Ton rapport est maintenant débloqué
          </p>

          {/* Receipt summary */}
          <div className="glass rounded-xl p-6 mb-8 text-left">
            <div className="flex items-center justify-between mb-4 pb-4 border-b border-white/5">
              <span className="text-zinc-400">Montant payé</span>
              <span className="font-bold text-emerald-400">
                {latestPurchase?.amount.toFixed(2) || '4.99'}€
              </span>
            </div>
            
            {searchQuery && (
              <div className="mb-4">
                <span className="text-xs text-zinc-500">Rapport pour</span>
                <p className="font-mono text-cyan-400">{searchQuery}</p>
              </div>
            )}

            <div className="flex items-center gap-2 text-sm text-zinc-400">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              Tous les résultats sont maintenant visibles
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-3">
            <Link href="/report" className="block">
              <Button className="w-full h-14 text-lg bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-black font-bold shadow-lg shadow-cyan-500/20 group">
                Voir mon rapport complet
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>

            <Button 
              variant="outline" 
              className="w-full border-white/10 hover:bg-white/5"
              onClick={() => {
                // Mock PDF download
                const link = document.createElement('a');
                link.href = '#';
                link.download = 'rapport-tracecheck.pdf';
                link.click();
              }}
            >
              <Download className="w-4 h-4 mr-2" />
              Télécharger en PDF
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
