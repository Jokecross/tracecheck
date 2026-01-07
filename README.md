# TraceCheck 🛡️

Frontend MVP pour l'application de surveillance de présence numérique.

## Stack
- Next.js 14+ (App Router)
- Zustand (State Management)
- TailwindCSS + shadcn/ui
- Framer Motion (Animations)
- Lucide React (Icônes)
- Sonner (Toasts)

## Installation

1. `npm install`
2. `npm run dev`
3. Ouvrir http://localhost:3000

## Architecture
- `/lib/mockData.ts` : Fausses données générées pour la simulation.
- `/lib/store.ts` : Gestion de l'état global et de la progression utilisateur (Zustand).
- `/components` : Composants UI (shadcn) et métier.
- `/app` : Pages et routing Next.js.

## Fonctionnalités Clés
- **Scan Simulé** : Animation de chargement immersive (`/scan/loading`).
- **Paywall & Floutage** : Incitation à l'upgrade (`/results`, `/pricing`).
- **Personalization Moment** : Modal contextuel après les résultats.
- **Engagement** : Badge "Next Action" persistant et score de présence.
