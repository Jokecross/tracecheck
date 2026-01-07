'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAppStore } from '@/lib/store';
import { 
  User, Mail, Shield, Eye, Trash2, 
  Download, LogOut, Check 
} from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

export default function AccountPage() {
  const { reset, isUnlocked, score, logout, userEmail } = useAppStore();

  const handleDelete = () => {
    toast.success("Compte supprimé avec succès");
    reset();
    setTimeout(() => {
      window.location.href = '/';
    }, 1500);
  };

  const handleExport = () => {
    toast.success("Export de tes données en cours...");
  };

  const handleLogout = () => {
    logout();
    toast.success("Déconnexion réussie");
    setTimeout(() => {
      window.location.href = '/';
    }, 1000);
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <section className="border-b border-white/5 bg-black/20">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500/30 to-emerald-500/30 flex items-center justify-center text-2xl font-bold">
              {userEmail ? userEmail.slice(0, 2).toUpperCase() : 'U'}
            </div>
            <div>
              <h1 className="text-2xl font-bold">Mon Compte</h1>
              <p className="text-zinc-400 text-sm">
                {userEmail || 'utilisateur@example.com'}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {/* Main Settings */}
          <div className="lg:col-span-2 space-y-6">
            {/* Profile */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="glass border-white/10">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="w-5 h-5 text-cyan-400" />
                    Profil
                  </CardTitle>
                  <CardDescription>Tes informations personnelles</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-zinc-400">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                      <Input 
                        id="email" 
                        defaultValue={userEmail || "utilisateur@example.com"} 
                        disabled 
                        className="pl-10 bg-black/20 border-white/10"
                      />
                    </div>
                  </div>
                  <Button variant="outline" className="border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10">
                    <Check className="w-4 h-4 mr-2" />
                    Sauvegarder
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            {/* Privacy */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="glass border-white/10">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="w-5 h-5 text-orange-400" />
                    Données & Confidentialité
                  </CardTitle>
                  <CardDescription>Transparence sur tes données</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="glass-subtle rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <Eye className="w-5 h-5 text-cyan-400 mt-0.5" />
                      <div>
                        <p className="font-medium text-sm mb-1">Sources de données</p>
                        <p className="text-xs text-zinc-500 leading-relaxed">
                          TraceCheck analyse uniquement les registres publiquement accessibles. 
                          Nous ne stockons pas tes mots de passe ni tes données privées.
                        </p>
                      </div>
                    </div>
                  </div>
                  <Button 
                    variant="outline" 
                    className="w-full sm:w-auto border-white/10 hover:bg-white/5"
                    onClick={handleExport}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Exporter mes données
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Stats */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <Card className="glass border-white/10">
                <CardHeader className="pb-4">
                  <CardTitle className="text-base">Ton activité</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-zinc-400">Score actuel</span>
                      <span className="font-bold text-cyan-400">{score ?? '--'}/100</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-zinc-400">Rapport débloqué</span>
                      <span className={`font-bold ${isUnlocked ? 'text-emerald-400' : 'text-zinc-500'}`}>
                        {isUnlocked ? 'Oui' : 'Non'}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Danger Zone */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="glass border-red-500/20">
                <CardHeader className="pb-4">
                  <CardTitle className="text-base text-red-400">Zone de danger</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button 
                    variant="outline" 
                    className="w-full border-white/10 hover:bg-white/5 text-zinc-400"
                    onClick={handleLogout}
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Se déconnecter
                  </Button>
                  <Button 
                    variant="destructive" 
                    className="w-full bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30"
                    onClick={handleDelete}
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Supprimer mon compte
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
