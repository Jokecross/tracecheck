'use client';

import { Suspense, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail, ArrowRight, Shield, Check, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { useAppStore, STRIPE_PAYMENT_LINK, TEST_MODE } from '@/lib/store';
import { motion } from 'framer-motion';
import { Logo } from '@/components/shared/Logo';
import { supabase } from '@/lib/supabase';

function SignupContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectToStripe = searchParams.get('redirect') === 'stripe';
  const { login, score, unlockReport } = useAppStore();
  
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // Check if user exists in Supabase
      const { data: existingUser } = await supabase
        .from('users')
        .select('id, email')
        .eq('email', email.toLowerCase())
        .single();

      if (existingUser) {
        // User exists, log them in with their ID
        login(email.toLowerCase(), existingUser.id);
        toast.success('Bon retour !');
      } else {
        // Create new user in Supabase
        const { data: newUser, error: insertError } = await supabase
          .from('users')
          .insert([{ email: email.toLowerCase() }])
          .select('id')
          .single();

        if (insertError) {
          console.error('Supabase error:', insertError);
          // Continue anyway for MVP - store locally
          login(email.toLowerCase());
        } else {
          login(email.toLowerCase(), newUser?.id);
        }
        toast.success('Compte créé !');
      }

      // MODE TEST : Skip Stripe et débloque directement
      if (TEST_MODE) {
        unlockReport();
        router.push('/checkout/success');
        return;
      }
      
      // MODE PRODUCTION : Redirect to Stripe payment
      window.location.href = STRIPE_PAYMENT_LINK;
      
    } catch (err) {
      console.error('Error:', err);
      // Fallback: just login locally
      login(email.toLowerCase());
      toast.success('Compte créé !');
      
      if (TEST_MODE) {
        unlockReport();
        router.push('/checkout/success');
      } else {
        window.location.href = STRIPE_PAYMENT_LINK;
      }
    } finally {
      setIsLoading(false);
    }
  };

  const benefits = [
    'Accès au rapport complet',
    'Détails des fuites détectées',
    'Guide de nettoyage personnalisé',
    'Export PDF inclus',
  ];

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <Link href="/" className="inline-flex items-center gap-2 mb-4">
            <Logo size={40} />
            <span className="font-bold text-2xl">
              Trace<span className="text-cyan-400">Check</span>
            </span>
          </Link>
          <p className="text-zinc-400">
            Crée ton compte pour débloquer ton rapport
          </p>
        </motion.div>

        {/* Score Preview */}
        {score && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="mb-6 p-4 glass border-white/10 rounded-xl text-center"
          >
            <p className="text-sm text-zinc-400 mb-1">Votre score de présence</p>
            <p className="text-4xl font-bold text-cyan-400">{score}<span className="text-lg text-zinc-500">/100</span></p>
          </motion.div>
        )}

        {/* Signup Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="glass border-white/10">
            <CardHeader className="text-center pb-2">
              <CardTitle className="text-xl">Créer un compte</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-zinc-400">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="vous@exemple.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="pl-10 bg-black/20 border-white/10 focus:border-cyan-500/50 h-12"
                    />
                  </div>
                  {error && (
                    <p className="text-red-400 text-xs">{error}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={!email || isLoading}
                  className="w-full h-12 bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-black font-semibold text-lg disabled:opacity-50"
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      Payer 4.99€
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </>
                  )}
                </Button>
              </form>

              {/* Benefits */}
              <div className="mt-6 pt-6 border-t border-white/5">
                <p className="text-sm text-zinc-400 mb-3">Ce que tu obtiens :</p>
                <ul className="space-y-2">
                  {benefits.map((benefit, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-zinc-300">
                      <Check className="w-4 h-4 text-emerald-400" />
                      {benefit}
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Security Note */}
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-center text-xs text-zinc-500 mt-6 flex items-center justify-center gap-2"
        >
          <Shield className="w-3 h-3" />
          Vos données sont sécurisées et ne seront jamais partagées
        </motion.p>
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
      </div>
    }>
      <SignupContent />
    </Suspense>
  );
}
