'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Search, User, Mail, AtSign, ChevronRight, Shield, Zap, Check, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAppStore } from '@/lib/store';

const SUGGESTIONS = [
  "Vérifier avant un entretien d'embauche",
  "Nettoyer d'anciens comptes oubliés",
  "Détecter des fuites de données",
  "Surveiller ma réputation en ligne",
];

export default function ScanPage() {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [pseudo, setPseudo] = useState('');
  const router = useRouter();
  const { setSearchQuery, hasScanned } = useAppStore();

  // Redirect if already scanned
  useEffect(() => {
    if (hasScanned) {
      router.replace('/results');
    }
  }, [hasScanned, router]);

  if (hasScanned) return null;

  // Calculate completion percentage
  const filledFields = [email, name, pseudo].filter(f => f.trim()).length;
  const completionPercent = Math.round((filledFields / 3) * 100);
  const isComplete = filledFields === 3;
  
  // Determine completion level
  const getCompletionInfo = () => {
    if (filledFields === 3) return { label: '✓ Prêt pour le scan complet !', color: 'text-emerald-400', bg: 'bg-emerald-500' };
    if (filledFields === 2) return { label: 'Plus qu\'un champ...', color: 'text-cyan-400', bg: 'bg-cyan-500' };
    if (filledFields === 1) return { label: 'Continue...', color: 'text-orange-400', bg: 'bg-orange-500' };
    return { label: 'Remplis les 3 champs pour lancer le scan', color: 'text-zinc-500', bg: 'bg-zinc-600' };
  };
  
  const completionInfo = getCompletionInfo();

  const handleScan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !name.trim() || !pseudo.trim()) return;
    
    // Build search query object
    const queryData = {
      email: email.trim(),
      name: name.trim() || null,
      pseudo: pseudo.trim() || null,
    };
    
    // Store the primary query (email) in the global state
    setSearchQuery(email.trim());
    
    // Encode all data in URL
    const params = new URLSearchParams();
    params.set('email', email.trim());
    if (name.trim()) params.set('name', name.trim());
    if (pseudo.trim()) params.set('pseudo', pseudo.trim());
    
    router.push(`/scan/loading?${params.toString()}`);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
      <div className="w-full max-w-xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-emerald-500/20 mb-6">
            <Search className="w-8 h-8 text-cyan-400" />
          </div>
          <h1 className="text-3xl font-bold mb-3">
            Lance ton <span className="gradient-text">analyse</span>
          </h1>
          <p className="text-zinc-400">
            Remplis les 3 champs pour une analyse complète de ton empreinte
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass rounded-2xl p-6 md:p-8"
        >
          {/* Completion Indicator */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className={`text-sm font-medium ${completionInfo.color}`}>
                {completionInfo.label}
              </span>
              <span className="text-xs text-zinc-500">{completionPercent}%</span>
            </div>
            <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
              <motion.div
                className={`h-full ${completionInfo.bg}`}
                initial={{ width: 0 }}
                animate={{ width: `${completionPercent}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
            {filledFields < 3 && (
              <p className="text-xs text-zinc-500 mt-2 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                {filledFields === 0 && "Les 3 champs sont obligatoires"}
                {filledFields === 1 && "Encore 2 champs à remplir"}
                {filledFields === 2 && "Plus qu'un champ !"}
              </p>
            )}
          </div>

          {/* Input Form */}
          <form onSubmit={handleScan} className="space-y-4">
            {/* Email - Required */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-zinc-400 flex items-center gap-2">
                <Mail className="w-4 h-4" />
                Email <span className="text-red-400">*</span>
                {email && <Check className="w-3 h-3 text-emerald-400" />}
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="votre@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-12 bg-black/20 border-white/10 focus:border-cyan-500/50 focus:ring-cyan-500/20"
              />
              <p className="text-xs text-zinc-600">Vérifie les fuites de données</p>
            </div>

            {/* Name - Required */}
            <div className="space-y-2">
              <Label htmlFor="name" className="text-zinc-400 flex items-center gap-2">
                <User className="w-4 h-4" />
                Nom complet <span className="text-red-400">*</span>
                {name && <Check className="w-3 h-3 text-emerald-400" />}
              </Label>
              <Input
                id="name"
                type="text"
                placeholder="Jean Dupont"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="h-12 bg-black/20 border-white/10 focus:border-cyan-500/50 focus:ring-cyan-500/20"
              />
              <p className="text-xs text-zinc-600">Recherche sur Google, réseaux sociaux, articles</p>
            </div>

            {/* Pseudo - Required */}
            <div className="space-y-2">
              <Label htmlFor="pseudo" className="text-zinc-400 flex items-center gap-2">
                <AtSign className="w-4 h-4" />
                Pseudo / Username <span className="text-red-400">*</span>
                {pseudo && <Check className="w-3 h-3 text-emerald-400" />}
              </Label>
              <Input
                id="pseudo"
                type="text"
                placeholder="dark_knight_42"
                value={pseudo}
                onChange={(e) => setPseudo(e.target.value)}
                required
                className="h-12 bg-black/20 border-white/10 focus:border-cyan-500/50 focus:ring-cyan-500/20"
              />
              <p className="text-xs text-zinc-600">Détecte les profils et comptes associés</p>
            </div>
            
            <Button 
              type="submit" 
              disabled={!isComplete}
              className="w-full h-14 text-lg bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-black font-bold shadow-lg shadow-cyan-500/20 disabled:opacity-50 disabled:cursor-not-allowed group mt-6"
            >
              <Zap className="w-5 h-5 mr-2" />
              {isComplete ? 'Lancer le scan complet' : `Remplis les ${3 - filledFields} champ${3 - filledFields > 1 ? 's' : ''} restant${3 - filledFields > 1 ? 's' : ''}`}
              <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </form>

          <div className="flex items-center gap-2 mt-4 text-xs text-zinc-500 justify-center">
            <Shield className="w-3 h-3" />
            <span>Uniquement les données publiquement accessibles</span>
          </div>
        </motion.div>

        {/* Suggestions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-8"
        >
          <p className="text-xs text-zinc-600 text-center mb-3">Pourquoi les gens utilisent TraceCheck :</p>
          <div className="flex flex-wrap justify-center gap-2">
            {SUGGESTIONS.map((s, i) => (
              <span
                key={i}
                className="text-xs px-3 py-1.5 rounded-full bg-white/5 text-zinc-400 border border-white/5"
              >
                {s}
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
