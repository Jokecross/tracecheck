export type RiskLevel = 'low' | 'medium' | 'high';

export interface ScanResult {
  id: string;
  source: string; // ex: LinkedIn, Public Directory, Social
  type: 'profile' | 'mention' | 'image' | 'leak';
  snippet: string;
  date: string;
  confidence: number; // 0-100
  riskLevel: RiskLevel;
  url?: string;
  isLocked: boolean;
  metadata?: {
    pwnCount?: number;
    dataClasses?: string[];
    description?: string;
    logoPath?: string;
    thumbnail?: string;
    original?: string;
  };
}

export const MOCK_RESULTS: ScanResult[] = [
  {
    id: '1',
    source: 'LinkedIn Public Index',
    type: 'profile',
    snippet: 'Profil détecté avec email visible',
    date: '2023-10-12',
    confidence: 98,
    riskLevel: 'medium',
    isLocked: false,
  },
  {
    id: '2',
    source: 'Forum Hardware.fr',
    type: 'mention',
    snippet: 'Discussion archivée : "Je recommande cet avis..."',
    date: '2018-05-20',
    confidence: 85,
    riskLevel: 'low',
    isLocked: true,
  },
  {
    id: '3',
    source: 'Base de données publique (Leak)',
    type: 'leak',
    snippet: 'Mot de passe partiel détecté dans une liste ancienne',
    date: '2021-01-15',
    confidence: 100,
    riskLevel: 'high',
    isLocked: true,
  },
  {
    id: '4',
    source: 'Pinterest',
    type: 'image',
    snippet: 'Photo de profil associée à votre pseudo',
    date: '2022-11-30',
    confidence: 70,
    riskLevel: 'low',
    isLocked: true,
  }
];

export const PROGRESS_STEPS = [
  "Initialisation du scanner...",
  "Analyse des registres publics...",
  "Triangulation des pseudos...",
  "Détection des images...",
  "Calcul du score de risque...",
  "Finalisation du rapport..."
];

