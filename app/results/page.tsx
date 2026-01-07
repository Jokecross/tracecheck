'use client';

import { useAppStore, PRICE } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { 
  AlertTriangle, Lock, Shield, Eye, CreditCard, 
  CheckCircle2, Clock, Users, Zap, FileText,
  AlertCircle, ArrowRight, Database, Globe,
  User, MessageSquare, Image, ExternalLink, XCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { PaywallModal } from '@/components/domain/PaywallModal';
import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function ResultsPage() {
  const { results, score, isUnlocked, searchQuery } = useAppStore();
  const [showPaywall, setShowPaywall] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ minutes: 14, seconds: 59 });
  const [todayUnlocks, setTodayUnlocks] = useState(1247);
  const [viewingUsers, setViewingUsers] = useState(Math.floor(Math.random() * 5) + 3);

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { minutes: prev.minutes - 1, seconds: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Fake live counters
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.7) setTodayUnlocks(prev => prev + 1);
      if (Math.random() > 0.8) setViewingUsers(Math.floor(Math.random() * 5) + 3);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleUnlockClick = () => setShowPaywall(true);

  const lockedCount = results.filter(r => r.isLocked).length;
  const unlockedResults = results.filter(r => !r.isLocked);
  const criticalCount = results.filter(r => r.riskLevel === 'high').length;
  const mediumCount = results.filter(r => r.riskLevel === 'medium').length;
  const hasLeak = results.some(r => r.type === 'leak');
  const leakCount = results.filter(r => r.type === 'leak').length;

  // Score interpretation (plus le score est BAS, plus l'exposition est ÉLEVÉE)
  const getScoreConfig = (s: number) => {
    if (s <= 40) return { 
      color: 'text-red-400', 
      bg: 'from-red-500/20 to-red-500/5',
      ring: 'stroke-red-500',
      label: 'Exposition critique',
      description: 'Tes données sont fortement exposées. Risque élevé d\'usurpation d\'identité.',
      urgency: 'critical'
    };
    if (s <= 65) return { 
      color: 'text-orange-500', 
      bg: 'from-orange-500/20 to-red-500/5',
      ring: 'stroke-orange-500',
      label: 'Exposition élevée',
      description: 'Plusieurs sources exposent tes données personnelles. Action recommandée.',
      urgency: 'high'
    };
    return { 
      color: 'text-orange-400', 
      bg: 'from-orange-500/20 to-orange-500/5',
      ring: 'stroke-orange-500',
      label: 'Exposition détectée',
      description: 'Ton empreinte numérique est visible. Des informations te concernant circulent en ligne.',
      urgency: 'medium'
    };
  };

  const scoreConfig = getScoreConfig(score ?? 65);
  const displayScore = score ?? 65;

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'profile': return <User className="w-4 h-4" />;
      case 'mention': return <MessageSquare className="w-4 h-4" />;
      case 'image': return <Image className="w-4 h-4" />;
      case 'leak': return <AlertTriangle className="w-4 h-4" />;
      default: return <Eye className="w-4 h-4" />;
    }
  };

  const getRiskBadge = (level: string) => {
    switch (level) {
      case 'high': return <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-red-500/20 text-red-400">CRITIQUE</span>;
      case 'medium': return <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-orange-500/20 text-orange-400">MODÉRÉ</span>;
      default: return <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-zinc-500/20 text-zinc-400">FAIBLE</span>;
    }
  };

  // If unlocked, redirect to report
  if (isUnlocked) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-emerald-500/20 flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10 text-emerald-400" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Rapport débloqué</h1>
          <p className="text-zinc-400 mb-6">Accède à tous les détails</p>
          <Link href="/report">
            <Button className="bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-black font-bold px-8">
              <FileText className="w-5 h-5 mr-2" />
              Voir le rapport
            </Button>
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-32">
      {/* Alert Banner */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`border-b ${scoreConfig.urgency === 'critical' ? 'bg-red-500/10 border-red-500/20' : 'bg-orange-500/10 border-orange-500/20'}`}
      >
        <div className="container mx-auto px-4 py-2.5">
          <p className={`text-center text-sm flex items-center justify-center gap-2 ${scoreConfig.urgency === 'critical' ? 'text-red-400' : 'text-orange-400'}`}>
            <AlertTriangle className="w-4 h-4" />
            <span>{results.length} signaux détectés • {criticalCount > 0 ? `${criticalCount} critique${criticalCount > 1 ? 's' : ''}` : `${mediumCount} à surveiller`}</span>
          </p>
        </div>
      </motion.div>

      {/* Hero Section */}
      <section className="py-8 md:py-12">
        <div className="container mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-md mx-auto text-center">
            
            {/* Query */}
            {searchQuery && (
              <p className="text-xs text-zinc-500 uppercase tracking-widest mb-6">
                Analyse de <span className="text-zinc-300 font-mono">{searchQuery}</span>
              </p>
            )}

            {/* Score Circle */}
            <div className="relative inline-flex items-center justify-center mb-4">
              <div className={`absolute inset-0 rounded-full blur-2xl opacity-40 bg-gradient-to-br ${scoreConfig.bg}`} />
              <svg className="w-36 h-36 -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="6" className="text-white/5" />
                <motion.circle
                  cx="50" cy="50" r="42" fill="none" strokeWidth="6" strokeLinecap="round"
                  className={scoreConfig.ring}
                  initial={{ strokeDasharray: '0 264' }}
                  animate={{ strokeDasharray: `${(displayScore / 100) * 264} 264` }}
                  transition={{ duration: 1.5, ease: 'easeOut' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <motion.span 
                  className={`text-4xl font-bold ${scoreConfig.color}`}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5 }}
                >
                  {displayScore}
                </motion.span>
                <span className="text-zinc-500 text-xs">/100</span>
              </div>
            </div>

            {/* Score Label */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>
              <p className={`text-lg font-semibold ${scoreConfig.color} mb-2`}>{scoreConfig.label}</p>
              <p className="text-sm text-zinc-400 mb-6 max-w-xs mx-auto">{scoreConfig.description}</p>
            </motion.div>

            {/* Stats Pills */}
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1 }}
              className="flex flex-wrap justify-center gap-2 mb-6"
            >
              <span className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs">
                <Database className="w-3 h-3 inline mr-1.5 text-cyan-400" />
                {results.length} signaux
              </span>
              {leakCount > 0 && (
                <span className="px-3 py-1.5 rounded-full bg-red-500/10 border border-red-500/20 text-xs text-red-400">
                  <AlertTriangle className="w-3 h-3 inline mr-1.5" />
                  {leakCount} fuite{leakCount > 1 ? 's' : ''}
                </span>
              )}
              <span className="px-3 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20 text-xs text-orange-400">
                <Lock className="w-3 h-3 inline mr-1.5" />
                {lockedCount} masqués
              </span>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Results Preview Section */}
      <section className="container mx-auto px-4 mb-8">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="max-w-lg mx-auto"
        >
          {/* Unlocked Result (Teaser) */}
          {unlockedResults.length > 0 && (
            <div className="mb-4">
              <p className="text-xs text-emerald-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                <Eye className="w-3 h-3" /> Aperçu gratuit
              </p>
              {unlockedResults.slice(0, 1).map((result) => (
                <div 
                  key={result.id}
                  className="p-4 rounded-xl bg-white/[0.03] border border-emerald-500/20"
                >
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-lg ${result.riskLevel === 'high' ? 'bg-red-500/20 text-red-400' : result.riskLevel === 'medium' ? 'bg-orange-500/20 text-orange-400' : 'bg-zinc-500/20 text-zinc-400'}`}>
                      {getTypeIcon(result.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-sm">{result.source}</span>
                        {getRiskBadge(result.riskLevel)}
                      </div>
                      <p className="text-xs text-zinc-400 line-clamp-2">{result.snippet}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Locked Results Preview */}
          <div className="mb-4">
            <p className="text-xs text-zinc-500 uppercase tracking-wider mb-2 flex items-center gap-1">
              <Lock className="w-3 h-3" /> {lockedCount} résultats masqués
            </p>
            <div className="space-y-2">
              {results.filter(r => r.isLocked).slice(0, 4).map((result, i) => (
                <motion.div 
                  key={result.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 1.4 + i * 0.1 }}
                  className="p-3 rounded-xl bg-white/[0.02] border border-white/5 relative overflow-hidden group cursor-pointer"
                  onClick={handleUnlockClick}
                >
                  {/* Blur overlay */}
                  <div className="absolute inset-0 backdrop-blur-[6px] bg-black/30 z-10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-xs text-cyan-400 flex items-center gap-1">
                      <Lock className="w-3 h-3" /> Débloquer
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${result.riskLevel === 'high' ? 'bg-red-500/10' : result.riskLevel === 'medium' ? 'bg-orange-500/10' : 'bg-zinc-500/10'}`}>
                      {getTypeIcon(result.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-zinc-300 blur-[4px] select-none">{result.source}</p>
                      <p className="text-xs text-zinc-500 blur-[5px] select-none truncate">{result.snippet?.slice(0, 40)}...</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {getRiskBadge(result.riskLevel)}
                      <Lock className="w-4 h-4 text-zinc-600" />
                    </div>
                  </div>
                </motion.div>
              ))}
              
              {lockedCount > 4 && (
                <div 
                  className="p-3 rounded-xl border border-dashed border-white/10 text-center cursor-pointer hover:border-cyan-500/30 transition-colors"
                  onClick={handleUnlockClick}
                >
                  <p className="text-xs text-zinc-500">
                    + {lockedCount - 4} autres résultats masqués
                  </p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.8 }}
          className="max-w-lg mx-auto"
        >
          {/* Live viewers */}
          <div className="flex items-center justify-center gap-2 mb-4">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-xs text-zinc-500">{viewingUsers} personnes consultent ce rapport</span>
          </div>

          {/* Main CTA Card */}
          <div 
            className="rounded-2xl border border-cyan-500/30 bg-gradient-to-b from-cyan-500/10 via-transparent to-transparent p-6 text-center cursor-pointer group"
            onClick={handleUnlockClick}
          >
            {/* Price */}
            <div className="mb-3">
              <span className="text-zinc-500 line-through text-sm">9.99€</span>
              <span className="text-4xl font-bold text-white ml-2">{PRICE.toFixed(2)}€</span>
              <span className="ml-2 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold">-50%</span>
            </div>

            <p className="text-zinc-400 text-sm mb-4">
              Accède aux {lockedCount} résultats + guide de protection personnalisé
            </p>

            {/* What's included */}
            <div className="grid grid-cols-2 gap-2 mb-5 text-left">
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                Tous les détails
              </div>
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                Sources exactes
              </div>
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                Guide protection
              </div>
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                Export PDF
              </div>
            </div>

            <Button 
              size="lg"
              className="w-full bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-black font-bold h-14 text-base group-hover:shadow-lg group-hover:shadow-cyan-500/25 transition-all"
            >
              <CreditCard className="w-5 h-5 mr-2" />
              Débloquer mon rapport
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>

            {/* Timer */}
            <div className="mt-4 p-2 rounded-lg bg-orange-500/10 border border-orange-500/20">
              <p className="text-xs text-orange-400 flex items-center justify-center gap-2">
                <Clock className="w-3.5 h-3.5" />
                Offre limitée : {String(timeLeft.minutes).padStart(2, '0')}:{String(timeLeft.seconds).padStart(2, '0')}
              </p>
            </div>
          </div>

          {/* Trust indicators */}
          <div className="flex items-center justify-center gap-6 mt-5 text-xs text-zinc-500">
            <span className="flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-emerald-400" />
              Paiement sécurisé
            </span>
            <span className="flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-cyan-400" />
              Accès immédiat
            </span>
          </div>

          {/* Social proof */}
          <p className="text-center text-xs text-zinc-600 mt-5">
            <Users className="w-3.5 h-3.5 inline mr-1.5" />
            {todayUnlocks.toLocaleString()} rapports débloqués aujourd'hui
          </p>
        </motion.div>
      </section>

      {/* Sticky Mobile CTA */}
      <motion.div
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        transition={{ delay: 2.5 }}
        className="fixed bottom-0 left-0 right-0 p-4 bg-black/95 backdrop-blur-xl border-t border-white/10 md:hidden z-50"
      >
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <div className="flex items-baseline gap-2">
              <span className="text-zinc-500 line-through text-xs">9.99€</span>
              <span className="text-xl font-bold text-white">{PRICE.toFixed(2)}€</span>
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-bold">-50%</span>
            </div>
            <p className="text-xs text-zinc-500">{lockedCount} résultats masqués</p>
          </div>
          <Button 
            onClick={handleUnlockClick}
            className="bg-gradient-to-r from-cyan-500 to-emerald-500 text-black font-bold px-6"
          >
            Débloquer
          </Button>
        </div>
      </motion.div>

      {/* Paywall Modal */}
      <PaywallModal 
        isOpen={showPaywall} 
        onClose={() => setShowPaywall(false)}
        lockedCount={lockedCount}
      />
    </div>
  );
}
