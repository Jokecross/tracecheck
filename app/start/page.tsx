'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ArrowRight, Search, Shield, Bell, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const STEPS = [
  {
    icon: Search,
    title: "Scannez votre empreinte",
    desc: "Notre algorithme analyse 50+ sources publiques pour détecter où vous apparaissez en ligne.",
    visual: (
      <div className="relative w-48 h-48 mx-auto">
        <motion.div
          className="absolute inset-0 border-2 border-cyan-500/30 rounded-full"
          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.2, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <motion.div
          className="absolute inset-6 border-2 border-cyan-500/40 rounded-full"
          animate={{ scale: [1, 1.1, 1], opacity: [0.6, 0.3, 0.6] }}
          transition={{ duration: 2, repeat: Infinity, delay: 0.3 }}
        />
        <motion.div
          className="absolute inset-12 bg-gradient-to-br from-cyan-500/20 to-emerald-500/20 rounded-full flex items-center justify-center"
        >
          <Search className="w-12 h-12 text-cyan-400" />
        </motion.div>
      </div>
    )
  },
  {
    icon: Shield,
    title: "Identifiez les risques",
    desc: "Découvrez les fuites potentielles, les vieux comptes oubliés et les mentions indésirables.",
    visual: (
      <div className="grid grid-cols-2 gap-3 w-48 mx-auto">
        {[
          { label: 'Profils', value: '4', color: 'cyan' },
          { label: 'Mentions', value: '7', color: 'emerald' },
          { label: 'Images', value: '2', color: 'orange' },
          { label: 'Fuites', value: '1', color: 'red' },
        ].map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className={`bg-${item.color}-500/10 border border-${item.color}-500/20 rounded-xl p-3 text-center`}
          >
            <div className={`text-2xl font-bold text-${item.color}-400`}>{item.value}</div>
            <div className="text-xs text-zinc-500">{item.label}</div>
          </motion.div>
        ))}
      </div>
    )
  },
  {
    icon: Bell,
    title: "Surveillez en continu",
    desc: "Activez des alertes pour être notifié dès qu'une nouvelle trace apparaît.",
    visual: (
      <div className="relative w-48 h-48 mx-auto flex items-center justify-center">
        <motion.div
          className="absolute w-20 h-20 bg-emerald-500/20 rounded-full"
          animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <div className="relative z-10 w-16 h-16 bg-gradient-to-br from-emerald-500/30 to-cyan-500/30 rounded-full flex items-center justify-center">
          <Bell className="w-8 h-8 text-emerald-400" />
        </div>
      </div>
    )
  },
];

export default function StartPage() {
  const [step, setStep] = useState(0);
  const router = useRouter();

  const handleNext = () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      router.push('/scan');
    }
  };

  const handleSkip = () => {
    router.push('/scan');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Progress */}
        <div className="flex gap-2 mb-12">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition-all duration-500 ${
                i <= step 
                  ? 'bg-gradient-to-r from-cyan-500 to-emerald-500' 
                  : 'bg-white/10'
              }`}
            />
          ))}
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="text-center"
          >
            {/* Visual */}
            <div className="mb-8 h-48 flex items-center justify-center">
              {STEPS[step].visual}
            </div>

            {/* Text */}
            <h1 className="text-2xl md:text-3xl font-bold mb-4">
              {STEPS[step].title}
            </h1>
            <p className="text-zinc-400 leading-relaxed mb-8 max-w-sm mx-auto">
              {STEPS[step].desc}
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Actions */}
        <div className="space-y-3">
          <Button
            onClick={handleNext}
            className="w-full h-14 text-lg bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-black font-bold shadow-lg shadow-cyan-500/20 group"
          >
            {step === STEPS.length - 1 ? 'Commencer' : 'Continuer'}
            <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
          </Button>
          
          {step < STEPS.length - 1 && (
            <Button
              variant="ghost"
              onClick={handleSkip}
              className="w-full text-zinc-500 hover:text-zinc-300"
            >
              Passer l'introduction
            </Button>
          )}
        </div>

        {/* Step indicator */}
        <p className="text-center text-xs text-zinc-600 mt-8">
          Étape {step + 1} sur {STEPS.length}
        </p>
      </div>
    </div>
  );
}
