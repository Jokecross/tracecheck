import type { Metadata } from 'next';
import { Outfit } from 'next/font/google';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { Toaster } from "@/components/ui/sonner"

const outfit = Outfit({ 
  subsets: ['latin'],
  variable: '--font-outfit',
});

export const metadata: Metadata = {
  title: 'TraceCheck - Maîtrisez votre présence en ligne',
  description: 'Scanner de présence numérique et surveillance de réputation. Découvrez où vous apparaissez en ligne.',
  keywords: ['réputation', 'vie privée', 'données personnelles', 'surveillance'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className="dark">
      <body className={`${outfit.className} min-h-screen`}>
        <div className="scanline" />
        <Header />
        <main className="relative">
        {children}
        </main>
        <Toaster 
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#12121a',
              border: '1px solid rgba(255,255,255,0.1)',
              color: '#fafafa',
            },
          }}
        />
      </body>
    </html>
  );
}
