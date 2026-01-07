'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Shield, Eye, Bell, Lock, Search, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Logo } from '@/components/shared/Logo';
import { motion } from 'framer-motion';
import { Footer } from '@/components/layout/Footer';
import { useEffect, useState } from 'react';
import { useAppStore } from '@/lib/store';

const features = [
  {
    icon: Search,
    title: "Scan Profond",
    desc: "Analyse de 50+ registres publics, réseaux sociaux et bases de données indexées.",
    color: "cyan"
  },
  {
    icon: Eye,
    title: "Visibilité Totale",
    desc: "Découvrez exactement ce que les recruteurs, partenaires ou curieux voient de vous.",
    color: "emerald"
  },
  {
    icon: Bell,
    title: "Alertes Temps Réel",
    desc: "Soyez notifié instantanément si de nouvelles mentions ou fuites sont détectées.",
    color: "orange"
  },
  {
    icon: Lock,
    title: "Données Sécurisées",
    desc: "Chiffrement bout-en-bout. Nous n'accédons qu'aux données publiques.",
    color: "purple"
  },
];




export default function LandingPage() {
  const router = useRouter();
  const { hasScanned } = useAppStore();

  // Redirect to results if already scanned
  useEffect(() => {
    if (hasScanned) {
      router.replace('/results');
    }
  }, [hasScanned, router]);

  if (hasScanned) return null;

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 bg-grid opacity-50" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
        
        <div className="container mx-auto px-4 py-20 md:py-32 relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-4xl mx-auto"
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border border-cyan-500/20 text-sm mb-8"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-zinc-300">+1,247 scans aujourd'hui</span>
            </motion.div>
            
            {/* Headline */}
<h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6">
                     Ce qu'Internet sait déjà sur toi{' '}
                     <span className="gradient-text">pourrait te surprendre.</span>
                   </h1>
            
<p className="text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto mb-10 leading-relaxed">
                     Découvre où ton nom apparaît en ligne et garde le contrôle de ta réputation numérique.
                   </p>
            
            {/* CTA Button */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
              <Link href="/scan">
                <Button size="lg" className="bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-black font-bold px-8 py-6 text-lg shadow-2xl shadow-cyan-500/20 group">
                  Lancer une analyse gratuite
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </div>
            
            <p className="text-sm text-zinc-500 flex items-center justify-center gap-2">
              <Lock className="w-4 h-4" />
              Données 100% publiques • Aucun mot de passe requis
            </p>
          </motion.div>
          
          {/* Floating Visual */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="mt-16 max-w-3xl mx-auto"
          >
            <div className="relative glass rounded-2xl p-1 glow-cyan">
              <div className="bg-black/40 rounded-xl p-6 md:p-8">
                {/* Fake Terminal */}
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-3 h-3 rounded-full bg-red-500/80" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                  <div className="w-3 h-3 rounded-full bg-green-500/80" />
                  <span className="text-xs text-zinc-500 ml-2">TraceCheck Scanner v2.4</span>
                </div>
                <div className="font-mono text-sm space-y-2">
                  <p className="text-emerald-400">$ tracecheck scan "lucas.martin@gmail.com"</p>
                  <p className="text-zinc-500">→ Analyse de 847 sources publiques...</p>
                  <p className="text-zinc-500">→ Vérification des bases de données compromises...</p>
                  <p className="text-red-400 font-bold">⚠ ALERTE: Email trouvé dans 3 fuites de données</p>
                  <p className="text-orange-400">⚠ Mot de passe exposé (LinkedIn 2021)</p>
                  <p className="text-cyan-400">→ 7 profils sociaux détectés</p>
                  <p className="text-cyan-400">→ 12 mentions sur forums/sites</p>
                  <p className="text-orange-400">⚠ 4 photos de profil indexées sur Google</p>
                  <p className="text-zinc-400">→ Ancien compte MySpace trouvé (2009)</p>
                  <p className="text-emerald-400 mt-2">✓ Rapport généré - <span className="text-red-400 font-bold">Score: 34/100</span> <span className="text-zinc-500">(Exposition critique)</span></p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
      
      
      {/* Features Section */}
      <section className="py-20 md:py-32">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Tout ce qu'il faut pour <span className="gradient-text">reprendre le contrôle</span>
            </h2>
            <p className="text-zinc-400 max-w-xl mx-auto">
              Une suite d'outils puissants pour surveiller, analyser et protéger votre présence en ligne.
            </p>
          </motion.div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group"
              >
                <div className="glass rounded-2xl p-6 h-full hover:border-cyan-500/30 transition-all duration-300 hover:-translate-y-1">
                  <div className={`w-12 h-12 rounded-xl bg-${feature.color}-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <feature.icon className={`w-6 h-6 text-${feature.color}-400`} />
                  </div>
                  <h3 className="font-bold text-lg mb-2">{feature.title}</h3>
                  <p className="text-sm text-zinc-400 leading-relaxed">{feature.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      
      {/* Final CTA */}
      <section className="py-20 md:py-32">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative max-w-4xl mx-auto text-center"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 to-emerald-500/20 rounded-3xl blur-3xl" />
            <div className="relative glass rounded-3xl p-8 md:p-16">
              <div className="flex justify-center mb-6">
                <Logo size={48} />
              </div>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Prêt à découvrir ton empreinte ?
              </h2>
              <p className="text-zinc-400 mb-8 max-w-lg mx-auto">
                Lance ta première analyse gratuite en moins de 30 secondes. 
                Aucune inscription requise.
              </p>
              <Link href="/scan">
                <Button size="lg" className="bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-black font-bold px-10 py-6 text-lg shadow-2xl shadow-cyan-500/20">
                  Analyser mon empreinte →
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <div className="flex items-center justify-center gap-6 mt-8 text-sm text-zinc-500">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Gratuit
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Sans inscription
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Résultats immédiats
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
      
      <Footer />
    </div>
  );
}
