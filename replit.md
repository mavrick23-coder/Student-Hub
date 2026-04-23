# Mamik AI

Application web mobile-first d'aide aux études en français, avec :
- **Assistant IA** (Claude) pour expliquer des concepts et corriger des devoirs
- **Quiz IA** générés à la volée sur n'importe quelle matière
- **Agenda** pour suivre devoirs, examens, cours, projets
- **Profil** avec statistiques d'apprentissage

## Stack

- Monorepo `pnpm` (Replit pnpm-workspace template)
- Frontend : React + Vite + TailwindCSS + shadcn/ui + wouter — `artifacts/mamik` (route `/`)
- Backend : Express + Drizzle ORM — `artifacts/api-server` (route `/api`)
- Base de données : PostgreSQL (Replit) via `DATABASE_URL`
- IA : Anthropic Claude (modèle `claude-sonnet-4-6`) via l'intégration Replit (env `AI_INTEGRATIONS_ANTHROPIC_*`)
- Spec API : OpenAPI 3.1 (`lib/api-spec/openapi.yaml`) → orval pour client React + zod

## Architecture

```
artifacts/
  mamik/                     # Frontend React (mobile-first, thème violet)
    src/pages/               # Home, Chat, Historique, Quiz, QuizPlay, Agenda, Profil
    src/components/          # Layout, PageHeader, ui/ (shadcn)
    src/lib/                 # queryClient, subjects, utils
  api-server/                # Backend Express
    src/routes/              # anthropic, quizzes, agenda, stats, health
lib/
  api-spec/openapi.yaml      # Spec source de vérité
  api-client-react/          # Hooks React Query générés (orval)
  api-zod/                   # Schémas zod générés
  db/src/schema/             # conversations, messages, quizzes, agenda
  integrations-anthropic-ai/ # Client Anthropic préconfiguré
```

## Endpoints clés

- `POST /api/anthropic/conversations/:id/messages` — streaming SSE des réponses
- `POST /api/quizzes` — génère un quiz JSON avec Claude
- `POST /api/quizzes/:id/submit` — corrige + enregistre le score
- `GET  /api/stats/dashboard` — statistiques utilisateur

## Conventions UI

- Police titres : `Outfit`, corps : `Inter`
- Palette : violet/purple (variables CSS dans `index.css`)
- Aucune emoji, icônes via `lucide-react`
- Tout en français
- Mobile-first (max-width: 2xl, navigation par onglets en bas)

## Notes

- Free tier : un seul artefact frontend (`mamik`)
- Tous les hooks API sont auto-générés par orval — ne pas modifier `lib/api-client-react/src/generated/*` ni `lib/api-zod/src/generated/*` à la main
- Pour ajouter une route : 1) éditer `openapi.yaml`, 2) `pnpm --filter @workspace/api-spec run codegen`, 3) implémenter dans `artifacts/api-server/src/routes/`
