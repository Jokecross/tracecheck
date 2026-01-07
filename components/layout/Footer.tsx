import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';

const footerLinks = {
  product: [
    { label: 'Scanner', href: '/scan' },
    { label: 'Surveillance', href: '/monitoring' },
    { label: 'Tarifs', href: '/pricing' },
  ],
  legal: [
    { label: 'Confidentialité', href: '#' },
    { label: 'CGU', href: '#' },
    { label: 'Mentions légales', href: '#' },
  ],
  company: [
    { label: 'À propos', href: '#' },
    { label: 'Blog', href: '#' },
    { label: 'Contact', href: '#' },
  ],
};

export function Footer() {
  return (
    <footer className="border-t border-white/5 bg-black/20">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <ShieldCheck className="w-6 h-6 text-cyan-400" />
              <span className="font-bold">TraceCheck</span>
            </Link>
            <p className="text-sm text-zinc-500 leading-relaxed">
              Reprends le contrôle de ta présence numérique. 
              Scanne, surveille, protège.
            </p>
          </div>

          {/* Product */}
          <div>
            <h4 className="font-semibold text-sm mb-4 text-zinc-300">Produit</h4>
            <ul className="space-y-2">
              {footerLinks.product.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-zinc-500 hover:text-cyan-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-semibold text-sm mb-4 text-zinc-300">Légal</h4>
            <ul className="space-y-2">
              {footerLinks.legal.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm text-zinc-500 hover:text-cyan-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="font-semibold text-sm mb-4 text-zinc-300">Entreprise</h4>
            <ul className="space-y-2">
              {footerLinks.company.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm text-zinc-500 hover:text-cyan-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-white/5 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-zinc-600">
            © 2026 TraceCheck. Tous droits réservés.
          </p>
          <p className="text-xs text-zinc-600">
            🔒 Nous n'accédons qu'aux données publiquement disponibles.
          </p>
        </div>
      </div>
    </footer>
  );
}

