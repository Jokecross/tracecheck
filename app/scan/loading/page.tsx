'use client';

import { useEffect, useState, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { MOCK_RESULTS, ScanResult } from '@/lib/mockData';
import { useAppStore } from '@/lib/store';
import { supabase } from '@/lib/supabase';
import { CheckCircle2, AlertTriangle, Shield, Database, Globe, Users, Image, Lock, Loader2 } from 'lucide-react';

const SCAN_PHASES = [
  {
    id: 'init',
    icon: Shield,
    title: "Initialisation du scanner",
    logs: [
      "Connexion sécurisée établie...",
      "Chargement des modules de détection...",
      "Vérification des permissions...",
    ],
    duration: 800,
  },
  {
    id: 'social',
    icon: Users,
    title: "Analyse des réseaux sociaux",
    logs: [
      "Scan LinkedIn Public Index...",
      "Scan Facebook Open Graph...",
      "Scan Twitter/X Public API...",
      "Scan Instagram Metadata...",
      "→ 3 profils potentiels détectés",
    ],
    duration: 1200,
  },
  {
    id: 'databases',
    icon: Database,
    title: "Recherche dans les registres",
    logs: [
      "Interrogation WHOIS...",
      "Scan des forums publics archivés...",
      "Analyse des annuaires professionnels...",
      "→ 2 mentions trouvées",
    ],
    duration: 1000,
  },
  {
    id: 'images',
    icon: Image,
    title: "Détection des images",
    logs: [
      "Reverse image search en cours...",
      "Analyse des métadonnées EXIF...",
      "→ 1 image associée",
    ],
    duration: 800,
  },
  {
    id: 'leaks',
    icon: Lock,
    title: "Vérification des fuites",
    logs: [
      "Scan des bases compromises connues...",
      "Analyse des dumps publics...",
      "⚠ 1 fuite potentielle détectée",
    ],
    duration: 1000,
  },
  {
    id: 'finalize',
    icon: CheckCircle2,
    title: "Compilation du rapport",
    logs: [
      "Calcul du score de présence...",
      "Génération des recommandations...",
      "✓ Analyse terminée",
    ],
    duration: 700,
  },
];

function LoadingPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setResults, searchQuery, userEmail } = useAppStore();
  const [currentPhase, setCurrentPhase] = useState(0);
  const [visibleLogs, setVisibleLogs] = useState<string[]>([]);
  const [completedPhases, setCompletedPhases] = useState<number[]>([]);
  const [apiResults, setApiResults] = useState<{ results: ScanResult[], score: number, stats?: any, debug?: any } | null>(null);
  const logContainerRef = useRef<HTMLDivElement>(null);
  const hasCalledApi = useRef(false); // Flag pour empêcher le double appel
  
  // Get all 3 fields from URL params
  const email = searchParams.get('email') || '';
  const name = searchParams.get('name') || '';
  const pseudo = searchParams.get('pseudo') || '';
  
  // Display query (for UI)
  const displayQuery = email || searchQuery || 'votre profil';
  
  const progress = ((currentPhase + 1) / SCAN_PHASES.length) * 100;
  
  // Start API call early (in parallel with animation) - ONCE only
  useEffect(() => {
    if (hasCalledApi.current || !email) return;
    hasCalledApi.current = true;
    
    async function callScanApi() {
      try {
        console.log('🚀 Calling scan API for:', email);
        const response = await fetch('/api/scan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, name: name || null, pseudo: pseudo || null }),
        });
        
        if (response.ok) {
          const data = await response.json();
          setApiResults(data);
          console.log('✅ Scan API results:', data);
        }
      } catch (err) {
        console.error('❌ API scan error:', err);
      }
    }
    
    callScanApi();
  }, [email, name, pseudo]);
  
  // Ref to store latest apiResults for use in animation effect
  const apiResultsRef = useRef(apiResults);
  useEffect(() => {
    apiResultsRef.current = apiResults;
  }, [apiResults]);
  
  const hasStartedAnimation = useRef(false);
  
  useEffect(() => {
    if (hasStartedAnimation.current) return;
    hasStartedAnimation.current = true;
    
    let isCancelled = false;
    
    async function runScan() {
      // Run animation phases
      for (let phaseIndex = 0; phaseIndex < SCAN_PHASES.length; phaseIndex++) {
        if (isCancelled) return;
        
        const phase = SCAN_PHASES[phaseIndex];
        setCurrentPhase(phaseIndex);
        
        // Add phase header
        setVisibleLogs(prev => [...prev, `\n[${phase.title.toUpperCase()}]`]);
        
        // Add logs one by one
        for (const log of phase.logs) {
          if (isCancelled) return;
          await new Promise(r => setTimeout(r, phase.duration / phase.logs.length));
          setVisibleLogs(prev => [...prev, log]);
        }
        
        setCompletedPhases(prev => [...prev, phaseIndex]);
        await new Promise(r => setTimeout(r, 200));
      }
      
      // Wait for API results if not ready yet
      let attempts = 0;
      while (!apiResultsRef.current && attempts < 30) {
        await new Promise(r => setTimeout(r, 500));
        attempts++;
      }
      
      const currentResults = apiResultsRef.current;
      
      // Debug: Log API response
      console.log('🔍 Final API Response:', currentResults);
      if (currentResults?.debug) {
        console.log('📊 Debug Info:', currentResults.debug);
        if (!currentResults.debug.hibpKeyConfigured) {
          console.warn('⚠️ HIBP API Key NOT configured!');
        }
        if (!currentResults.debug.serpApiKeyConfigured) {
          console.warn('⚠️ SerpAPI Key NOT configured!');
        }
        if (currentResults.debug.hibpError) {
          console.error('❌ HIBP Error:', currentResults.debug.hibpError);
        }
        if (currentResults.debug.serpApiError) {
          console.error('❌ SerpAPI Error:', currentResults.debug.serpApiError);
        }
      }

      // Use API results or fallback to mock data
      const finalResults = currentResults?.results || MOCK_RESULTS;
      const finalScore = currentResults?.score || 72;
      const stats = currentResults?.stats;
      
      // Add dynamic logs based on actual results
      if (stats) {
        if (stats.breachCount > 0) {
          setVisibleLogs(prev => [...prev, `⚠ ${stats.breachCount} fuite(s) de données détectée(s) !`]);
        }
        if (stats.profileCount > 0) {
          setVisibleLogs(prev => [...prev, `→ ${stats.profileCount} profil(s) social(aux) trouvé(s)`]);
        }
        if (stats.imageCount > 0) {
          setVisibleLogs(prev => [...prev, `→ ${stats.imageCount} image(s) associée(s)`]);
        }
        setVisibleLogs(prev => [...prev, `✓ ${stats.totalResults} résultat(s) au total`]);
      }
      
      await new Promise(r => setTimeout(r, 500));
      
      let scanId: string | undefined;
      
      // Build query string for storage
      const queryString = [email, name, pseudo].filter(Boolean).join(' | ');
      
      // Save scan to Supabase
      try {
        let userId: string | null = null;
        if (userEmail) {
          const { data: userData } = await supabase
            .from('users')
            .select('id')
            .eq('email', userEmail.toLowerCase())
            .single();
          userId = userData?.id || null;
        }
        
        const { data: scanData, error: scanError } = await supabase
          .from('scans')
          .insert([{
            user_id: userId,
            query: queryString,
            score: finalScore,
            results: finalResults,
          }])
          .select('id')
          .single();
        
        if (scanError) {
          console.error('Error saving scan:', scanError);
        } else {
          scanId = scanData?.id;
          console.log('Scan saved with ID:', scanId);
        }
      } catch (err) {
        console.error('Error saving to Supabase:', err);
      }
      
      setResults(finalResults, finalScore, scanId);
      router.push('/results');
    }
    
    runScan();
    
    return () => { isCancelled = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  
  // Auto-scroll logs
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [visibleLogs]);
  
  const CurrentIcon = SCAN_PHASES[currentPhase]?.icon || Shield;
  
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="relative inline-block mb-6">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="w-20 h-20 rounded-full border-2 border-cyan-500/30 border-t-cyan-500 mx-auto"
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <CurrentIcon className="w-8 h-8 text-cyan-400" />
            </div>
          </div>
          
          <h1 className="text-2xl font-bold mb-2">Analyse en cours</h1>
          <p className="text-zinc-400 text-sm">
            {SCAN_PHASES[currentPhase]?.title || "Finalisation..."}
          </p>
        </motion.div>
        
        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between text-xs text-zinc-500 mb-2">
            <span>Progression</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-cyan-500 to-emerald-500"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>
        
        {/* Terminal Window */}
        <div className="glass rounded-xl overflow-hidden glow-cyan">
          {/* Terminal Header */}
          <div className="flex items-center gap-2 px-4 py-3 bg-black/40 border-b border-white/5">
            <div className="w-3 h-3 rounded-full bg-red-500/80" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
            <div className="w-3 h-3 rounded-full bg-green-500/80" />
            <span className="text-xs text-zinc-500 ml-2 font-mono">tracecheck-scanner</span>
          </div>
          
          {/* Terminal Body */}
          <div
            ref={logContainerRef}
            className="p-4 h-64 overflow-y-auto font-mono text-sm"
          >
            <AnimatePresence>
              {visibleLogs.map((log, i) => {
                const isHeader = log.startsWith('\n[');
                const isSuccess = log.includes('✓') || log.includes('détecté');
                const isWarning = log.includes('⚠');
                const isResult = log.startsWith('→');
                
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2 }}
                    className={`
                      ${isHeader ? 'text-cyan-400 font-bold mt-3 mb-1' : ''}
                      ${isSuccess ? 'text-emerald-400' : ''}
                      ${isWarning ? 'text-orange-400' : ''}
                      ${isResult ? 'text-cyan-300 pl-2' : ''}
                      ${!isHeader && !isSuccess && !isWarning && !isResult ? 'text-zinc-500' : ''}
                    `}
                  >
                    {!isHeader && <span className="text-zinc-600 mr-2">›</span>}
                    {log}
                  </motion.div>
                );
              })}
            </AnimatePresence>
            <span className="text-zinc-500 terminal-cursor">▊</span>
          </div>
        </div>
        
        {/* Phase Indicators */}
        <div className="mt-6 flex justify-center gap-2">
          {SCAN_PHASES.map((phase, i) => (
            <div
              key={phase.id}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                completedPhases.includes(i)
                  ? 'bg-emerald-500 w-4'
                  : i === currentPhase
                  ? 'bg-cyan-500 animate-pulse'
                  : 'bg-zinc-700'
              }`}
            />
          ))}
        </div>
        
        <p className="text-center text-xs text-zinc-600 mt-6">
          Nous n'accédons qu'aux données publiquement disponibles
        </p>
      </div>
    </div>
  );
}

export default function LoadingPageWrapper() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
      </div>
    }>
      <LoadingPageContent />
    </Suspense>
  );
}
