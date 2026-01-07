'use client';

import { useEffect, useState, useMemo } from 'react';
import { useAppStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Download, Share2, ExternalLink, 
  User, MessageSquare, Image, AlertTriangle,
  CheckCircle2, Clock, Shield, Zap, Copy,
  AlertCircle, Eye, Trash2, Key, Globe,
  FileText, Lock, Star, Sparkles, Mail
} from 'lucide-react';
import { ScanResult } from '@/lib/mockData';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { ScoreGauge } from '@/components/domain/ScoreGauge';
import confetti from 'canvas-confetti';

interface ActionItem {
  id: string;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  done: boolean;
  icon: React.ReactNode;
}

// Générer des actions dynamiques basées sur les vrais résultats
function generateActionItems(results: ScanResult[], searchQuery: string | null): ActionItem[] {
  const actions: ActionItem[] = [];
  let actionId = 0;

  // 1. Actions pour les fuites de données
  const leaks = results.filter(r => r.type === 'leak');
  if (leaks.length > 0) {
    // Action haute priorité pour chaque fuite avec mot de passe
    const passwordLeaks = leaks.filter(r => 
      r.snippet?.toLowerCase().includes('password') || 
      r.metadata?.dataClasses?.includes('Passwords')
    );
    
    if (passwordLeaks.length > 0) {
      actions.push({
        id: `action-${actionId++}`,
        title: 'Changer tes mots de passe compromis',
        description: `${passwordLeaks.length} service(s) ont exposé tes mots de passe. Utilise des mots de passe uniques.`,
        priority: 'high',
        done: false,
        icon: <Key className="w-4 h-4" />,
      });
    }

    // Action pour activer 2FA
    actions.push({
      id: `action-${actionId++}`,
      title: 'Activer l\'authentification 2FA',
      description: 'Ajoute une double authentification sur tes comptes importants (email, banque, réseaux).',
      priority: 'high',
      done: false,
      icon: <Shield className="w-4 h-4" />,
    });

    // Action pour vérifier les emails suspects
    actions.push({
      id: `action-${actionId++}`,
      title: 'Surveiller les emails suspects',
      description: 'Sois vigilant aux tentatives de phishing suite aux fuites détectées.',
      priority: 'medium',
      done: false,
      icon: <Mail className="w-4 h-4" />,
    });
  }

  // 2. Actions pour les profils publics
  const profiles = results.filter(r => r.type === 'profile');
  if (profiles.length > 0) {
    actions.push({
      id: `action-${actionId++}`,
      title: 'Vérifier tes paramètres de confidentialité',
      description: `${profiles.length} profil(s) public(s) détecté(s). Limite la visibilité de tes informations.`,
      priority: 'medium',
      done: false,
      icon: <Eye className="w-4 h-4" />,
    });
  }

  // 3. Actions pour les images
  const images = results.filter(r => r.type === 'image');
  if (images.length > 0) {
    actions.push({
      id: `action-${actionId++}`,
      title: 'Vérifier les images indexées',
      description: `${images.length} image(s) associée(s) à ton identité trouvée(s) en ligne.`,
      priority: 'low',
      done: false,
      icon: <Image className="w-4 h-4" />,
    });
  }

  // 4. Actions pour les mentions/data brokers
  const mentions = results.filter(r => r.type === 'mention');
  if (mentions.length > 0 || results.some(r => r.source?.includes('Data Broker'))) {
    actions.push({
      id: `action-${actionId++}`,
      title: 'Demander la suppression de tes données',
      description: 'Contacte les sites de data brokers pour supprimer tes informations personnelles.',
      priority: 'medium',
      done: false,
      icon: <Trash2 className="w-4 h-4" />,
    });
  }

  // 5. Action générique toujours présente
  actions.push({
    id: `action-${actionId++}`,
    title: 'Créer une alerte Google',
    description: `Configure une alerte pour "${searchQuery || 'ton nom'}" pour surveiller les nouvelles mentions.`,
    priority: 'low',
    done: false,
    icon: <Globe className="w-4 h-4" />,
  });

  return actions;
}

export default function ReportPage() {
  const { isUnlocked, score, searchQuery, results } = useAppStore();
  const router = useRouter();
  const [showConfetti, setShowConfetti] = useState(false);

  // Générer les actions dynamiquement
  const initialActions = useMemo(() => 
    generateActionItems(results, searchQuery), 
    [results, searchQuery]
  );
  const [actionItems, setActionItems] = useState<ActionItem[]>(initialActions);

  useEffect(() => {
    if (!isUnlocked) {
      router.replace('/results');
    }
  }, [isUnlocked, router]);

  // Confetti on first load
  useEffect(() => {
    if (isUnlocked && !showConfetti) {
      setShowConfetti(true);
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#06b6d4', '#10b981', '#f97316'],
      });
    }
  }, [isUnlocked, showConfetti]);

  if (!isUnlocked) return null;

  const handleExport = () => {
    toast.success('Export PDF généré !', {
      description: 'Le téléchargement va commencer...',
    });
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(`Mon score TraceCheck : ${score}/100 - Vérifie le tien sur tracecheck.app`);
    toast.success('Copié !');
  };

  const handleShare = () => {
    toast.success('Lien de partage créé !');
  };

  const toggleAction = (id: string) => {
    setActionItems(prev => prev.map(item => 
      item.id === id ? { ...item, done: !item.done } : item
    ));
    toast.success('Action mise à jour !');
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'profile': return <User className="w-4 h-4" />;
      case 'mention': return <MessageSquare className="w-4 h-4" />;
      case 'image': return <Image className="w-4 h-4" />;
      case 'leak': return <AlertTriangle className="w-4 h-4" />;
      default: return <Eye className="w-4 h-4" />;
    }
  };

  const getRiskStyles = (level: string) => {
    switch (level) {
      case 'high': return { bg: 'bg-red-500/20', border: 'border-red-500/30', text: 'text-red-400', label: 'CRITIQUE' };
      case 'medium': return { bg: 'bg-orange-500/20', border: 'border-orange-500/30', text: 'text-orange-400', label: 'MODÉRÉ' };
      default: return { bg: 'bg-emerald-500/20', border: 'border-emerald-500/30', text: 'text-emerald-400', label: 'FAIBLE' };
    }
  };

  const completedActions = actionItems.filter(a => a.done).length;
  const leakCount = results.filter(r => r.type === 'leak').length;
  const criticalCount = results.filter(r => r.riskLevel === 'high').length;

  return (
    <div className="min-h-screen pb-20">
      {/* Success Header */}
      <section className="relative overflow-hidden border-b border-white/5">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 to-emerald-500/10" />
        <div className="container mx-auto px-4 py-6 md:py-8 relative">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl md:text-2xl font-bold">Rapport Complet</h1>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold">
                    DÉBLOQUÉ
                  </span>
                </div>
                <p className="text-zinc-400 text-sm">
                  {searchQuery && <span className="font-mono text-cyan-400">{searchQuery}</span>}
                  {' '} • Généré le {new Date().toLocaleDateString('fr-FR')}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button 
                onClick={handleExport}
                className="bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-black font-semibold"
              >
                <Download className="w-4 h-4 mr-2" />
                Télécharger PDF
              </Button>
              <Button variant="outline" className="border-white/10" onClick={handleShare}>
                <Share2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-6">
          
          {/* Left Column - Score & Actions */}
          <div className="space-y-6">
            {/* Score Card */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="glass border-white/10 overflow-hidden">
                <div className="bg-gradient-to-br from-cyan-500/10 to-emerald-500/10 p-6">
                  <div className="flex justify-center">
                    <ScoreGauge score={score ?? 65} size={140} strokeWidth={10} />
                  </div>
                  <div className="text-center mt-4">
                    <p className="text-sm text-zinc-400">Score d'Exposition</p>
                    <p className="text-xs text-zinc-500 mt-1">
                      Plus le score est bas, plus tu es exposé
                    </p>
                  </div>
                </div>
                <CardContent className="p-4 border-t border-white/5">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div>
                      <div className="text-lg font-bold text-cyan-400">{results.length}</div>
                      <div className="text-xs text-zinc-500">Signaux</div>
                    </div>
                    <div>
                      <div className="text-lg font-bold text-red-400">{criticalCount}</div>
                      <div className="text-xs text-zinc-500">Critiques</div>
                    </div>
                    <div>
                      <div className="text-lg font-bold text-orange-400">{leakCount}</div>
                      <div className="text-xs text-zinc-500">Fuites</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Action Items - DYNAMIQUES */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <Card className="glass border-white/10">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-cyan-400" />
                      Actions recommandées
                    </h3>
                    <span className="text-xs text-zinc-500">
                      {completedActions}/{actionItems.length}
                    </span>
                  </div>
                  
                  {/* Progress bar */}
                  <div className="h-2 bg-white/5 rounded-full mb-4 overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-cyan-500 to-emerald-500"
                      initial={{ width: 0 }}
                      animate={{ width: `${(completedActions / actionItems.length) * 100}%` }}
                    />
                  </div>

                  <div className="space-y-3">
                    {actionItems.map((action, i) => (
                      <motion.div
                        key={action.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 + i * 0.1 }}
                        className={`p-3 rounded-xl border transition-all cursor-pointer ${
                          action.done 
                            ? 'bg-emerald-500/10 border-emerald-500/30' 
                            : 'bg-white/5 border-white/10 hover:border-cyan-500/30'
                        }`}
                        onClick={() => toggleAction(action.id)}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 ${
                            action.done 
                              ? 'bg-emerald-500 border-emerald-500' 
                              : 'border-zinc-500'
                          }`}>
                            {action.done && <CheckCircle2 className="w-3 h-3 text-black" />}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className={`${action.done ? 'text-zinc-500' : ''}`}>
                                {action.icon}
                              </span>
                              <p className={`text-sm font-medium ${action.done ? 'line-through text-zinc-500' : ''}`}>
                                {action.title}
                              </p>
                            </div>
                            <p className="text-xs text-zinc-500 mt-0.5">{action.description}</p>
                          </div>
                          {action.priority === 'high' && !action.done && (
                            <span className="text-xs px-2 py-0.5 rounded bg-red-500/20 text-red-400 flex-shrink-0">
                              URGENT
                            </span>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Share Card */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <Card className="glass border-cyan-500/20">
                <CardContent className="p-5 text-center">
                  <Star className="w-8 h-8 text-cyan-400 mx-auto mb-3" />
                  <h3 className="font-bold mb-1">Partage ton score</h3>
                  <p className="text-xs text-zinc-400 mb-4">
                    Montre que tu prends soin de ta vie privée
                  </p>
                  <Button 
                    variant="outline" 
                    className="w-full border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10"
                    onClick={handleCopy}
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    Copier mon résultat
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Right Column - Full Results */}
          <div className="lg:col-span-2">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-cyan-400" />
                Tous tes résultats
                <span className="text-xs text-zinc-500 font-normal">({results.length} détectés)</span>
              </h2>

              <div className="space-y-4">
                {results.map((result, index) => {
                  const riskStyle = getRiskStyles(result.riskLevel);
                  return (
                    <motion.div
                      key={result.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 + index * 0.05 }}
                    >
                      <Card className={`glass border ${riskStyle.border} overflow-hidden hover:scale-[1.01] transition-transform`}>
                        <CardContent className="p-0">
                          {/* Header */}
                          <div className={`${riskStyle.bg} px-5 py-3 border-b ${riskStyle.border}`}>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className={`p-2 rounded-lg ${riskStyle.bg} border ${riskStyle.border}`}>
                                  {getTypeIcon(result.type)}
                                </div>
                                <div>
                                  <h3 className="font-bold">{result.source}</h3>
                                  <div className="flex items-center gap-2 text-xs text-zinc-500">
                                    <span className="uppercase">{result.type}</span>
                                    <span>•</span>
                                    <Clock className="w-3 h-3" />
                                    <span>{result.date}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="text-right">
                                <span className={`text-xs px-2 py-1 rounded-full ${riskStyle.bg} ${riskStyle.text} font-bold border ${riskStyle.border}`}>
                                  {riskStyle.label}
                                </span>
                                <p className="text-xs text-zinc-500 mt-1">{result.confidence}% confiance</p>
                              </div>
                            </div>
                          </div>

                          {/* Content */}
                          <div className="p-5">
                            <div className="bg-black/30 rounded-lg p-4 border border-white/5 mb-4">
                              <p className="text-sm text-zinc-300 leading-relaxed">{result.snippet}</p>
                              
                              {/* Additional details for leaks */}
                              {result.type === 'leak' && result.metadata?.dataClasses && (
                                <div className="mt-3 pt-3 border-t border-white/5">
                                  <p className="text-xs text-zinc-500 mb-2">Données exposées :</p>
                                  <div className="flex flex-wrap gap-1">
                                    {result.metadata.dataClasses.slice(0, 5).map((dataClass: string, i: number) => (
                                      <span key={i} className="px-2 py-0.5 rounded bg-red-500/10 text-red-400 text-xs">
                                        {dataClass}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Actions */}
                            <div className="flex flex-wrap gap-2">
                              {result.url && (
                                <Button 
                                  size="sm" 
                                  variant="outline" 
                                  className="border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10"
                                  onClick={() => window.open(result.url, '_blank')}
                                >
                                  <ExternalLink className="w-3 h-3 mr-2" />
                                  Voir la source
                                </Button>
                              )}
                              {result.type === 'leak' && (
                                <Button size="sm" variant="outline" className="border-orange-500/30 text-orange-400 hover:bg-orange-500/10">
                                  <Shield className="w-3 h-3 mr-2" />
                                  Guide protection
                                </Button>
                              )}
                              {(result.type === 'profile' || result.type === 'mention') && (
                                <Button size="sm" variant="outline" className="border-red-500/30 text-red-400 hover:bg-red-500/10">
                                  <Trash2 className="w-3 h-3 mr-2" />
                                  Demander suppression
                                </Button>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>

              {/* Final CTA */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="mt-8"
              >
                <Card className="glass border-emerald-500/20 bg-gradient-to-r from-emerald-500/5 to-cyan-500/5">
                  <CardContent className="p-6 text-center">
                    <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-4" />
                    <h3 className="text-xl font-bold mb-2">Rapport complet généré !</h3>
                    <p className="text-zinc-400 text-sm mb-4">
                      Télécharge ton rapport PDF pour le conserver
                    </p>
                    <Button 
                      onClick={handleExport}
                      className="bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-black font-bold px-8"
                    >
                      <Download className="w-5 h-5 mr-2" />
                      Télécharger le PDF
                    </Button>
                    <p className="text-xs text-zinc-500 mt-4 flex items-center justify-center gap-1">
                      <Shield className="w-3 h-3" />
                      Ce rapport est personnel et confidentiel
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
