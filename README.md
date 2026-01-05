# IBKR-SWS Portfolio Analyzer

Web application pour connecter votre compte Interactive Brokers (IBKR) avec SimplyWallStreet pour visualiser votre portfolio et ses performances.

## Features

- **Connexion IBKR**: Intégration avec IBKR Client Portal API pour récupérer vos positions en temps réel
- **Dashboard interactif**: Visualisation claire de votre portfolio avec métriques clés
- **Graphiques de performance**: Suivi historique de la valeur de votre portfolio et P&L
- **Enrichissement SWS**: Structure prête pour intégrer les données SimplyWallStreet (scores, analyses)
- **Base de données**: Stockage SQLite pour l'historique des performances

## Stack Technique

### Backend
- Node.js + Express + TypeScript
- IBKR Client Portal API integration
- SQLite database
- Axios pour les requêtes HTTP

### Frontend
- React 18 + TypeScript
- Vite (build tool rapide)
- TailwindCSS (styling)
- Recharts (graphiques)

## Structure du Projet

```
.
├── backend/           # API Node.js
│   ├── src/
│   │   ├── config/    # Configuration
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── services/  # IBKR, SWS, Database
│   │   └── types/
│   └── package.json
├── frontend/          # Application React
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   └── types/
│   └── package.json
└── package.json       # Root workspace
```

## Prérequis

1. **Node.js 18+** installé
2. **Compte IBKR** avec accès API
3. **IBKR Client Portal Gateway** ou **TWS** en cours d'exécution

## Installation

### 1. Cloner et installer les dépendances

```bash
# Installer toutes les dépendances
npm install
cd backend && npm install
cd ../frontend && npm install
cd ..
```

### 2. Configurer IBKR Client Portal Gateway

Le Client Portal Gateway est nécessaire pour se connecter à IBKR.

**Télécharger:**
```bash
# Télécharger depuis: https://www.interactivebrokers.com/en/index.php?f=5041
# Ou utiliser la version standalone
```

**Démarrer le Gateway:**
```bash
# Sur Linux/Mac
./bin/run.sh root/conf.yaml

# Sur Windows
bin\\run.bat root\\conf.yaml
```

Par défaut, le gateway écoute sur `https://localhost:5000`

**Authentification:**
1. Accédez à https://localhost:5000
2. Connectez-vous avec vos identifiants IBKR
3. Le gateway restera actif pour les requêtes API

### 3. Configuration Backend

Créer le fichier `.env` dans le dossier `backend/`:

```bash
cd backend
cp .env.example .env
```

Éditer `.env`:
```env
# Server
PORT=3001
NODE_ENV=development

# IBKR Configuration
IBKR_ACCOUNT_ID=U1234567          # Votre ID de compte IBKR
IBKR_GATEWAY_URL=https://localhost:5000/v1/api
IBKR_USERNAME=votre_username      # Optionnel
IBKR_PASSWORD=votre_password      # Optionnel

# Database
DB_PATH=./data/portfolio.db
```

## Lancement de l'Application

### Option 1: Démarrage complet (recommandé)

Depuis la racine du projet:
```bash
npm run dev
```

Cela lance:
- Backend API sur `http://localhost:3001`
- Frontend sur `http://localhost:3000`

### Option 2: Démarrage séparé

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

## Utilisation

1. **Démarrer IBKR Client Portal Gateway** (voir section configuration)
2. **S'authentifier** via https://localhost:5000
3. **Lancer l'application** avec `npm run dev`
4. **Accéder au dashboard** sur http://localhost:3000

### Endpoints API

L'API backend expose les endpoints suivants:

- `GET /health` - Vérification du serveur
- `GET /api/portfolio/status` - Statut de connexion IBKR
- `GET /api/portfolio/summary` - Résumé du portfolio
- `GET /api/portfolio/enriched` - Portfolio enrichi avec données SWS
- `GET /api/portfolio/performance?days=30` - Historique de performance

## Dashboard

Le dashboard affiche:

### Métriques Principales
- **Total Value**: Valeur totale de vos positions
- **Total Cost**: Coût d'acquisition total
- **Unrealized P&L**: Gains/pertes non réalisés ($ et %)
- **Total Assets**: Valeur portfolio + cash

### Graphique de Performance
- Évolution de la valeur du portfolio dans le temps
- Évolution du P&L

### Table des Positions
- Symbol, quantité, prix moyen, prix actuel
- Valeur de marché
- P&L par position ($ et %)
- Secteur (si disponible)

## SimplyWallStreet Integration

⚠️ **Note importante**: SimplyWallStreet n'a pas d'API publique officielle.

Le service SWS actuel (`backend/src/services/sws.service.ts`) est une structure de base qui peut être étendue avec:

1. **Web Scraping**: Utiliser Puppeteer ou Cheerio pour extraire les données
2. **API non-officielle**: Si vous trouvez des endpoints publics
3. **Service tiers**: Intégrer un agrégateur de données financières

## Build pour Production

### Backend
```bash
cd backend
npm run build
npm start
```

### Frontend
```bash
cd frontend
npm run build
npm run preview
```

## Troubleshooting

### Erreur de connexion IBKR

**Problème**: "Failed to connect to IBKR"

**Solutions**:
1. Vérifier que le Client Portal Gateway est lancé
2. Vérifier que vous êtes authentifié sur https://localhost:5000
3. Vérifier l'ACCOUNT_ID dans le `.env`
4. Regarder les logs du gateway pour les erreurs

### Certificat SSL

Le gateway IBKR utilise un certificat auto-signé. Le code désactive la vérification SSL pour localhost (à des fins de développement uniquement).

### Pas de données de performance

Les données de performance sont collectées à chaque appel API. Il faut du temps pour accumuler l'historique. La première utilisation n'affichera pas de graphique.

## Développement

### Structure des fichiers

**Backend**:
- `services/ibkr.service.ts`: Communication avec IBKR API
- `services/sws.service.ts`: Structure pour SimplyWallStreet
- `services/database.service.ts`: Gestion SQLite
- `controllers/portfolio.controller.ts`: Logique métier
- `routes/portfolio.routes.ts`: Définition des routes

**Frontend**:
- `components/Dashboard.tsx`: Composant principal
- `components/Card.tsx`: Carte de métrique
- `components/PositionsTable.tsx`: Table des positions
- `components/PerformanceChart.tsx`: Graphique
- `hooks/usePortfolio.ts`: Hook pour récupérer les données

### Ajouter des fonctionnalités

**Exemple: Ajouter une nouvelle métrique**

1. Ajouter le type dans `backend/src/types/index.ts`
2. Modifier le service IBKR pour récupérer la donnée
3. Mettre à jour le contrôleur
4. Ajouter l'affichage dans le frontend

## Sécurité

⚠️ **Important**:
- Ne jamais commiter le fichier `.env`
- Garder vos credentials IBKR en sécurité
- Le certificat SSL auto-signé est OK pour dev, mais pas pour production
- Ajouter une authentification si vous exposez l'app publiquement

## License

MIT

## Support

Pour les problèmes IBKR API, consulter:
- [IBKR Client Portal API Documentation](https://www.interactivebrokers.com/api/doc.html)
- [IBKR Web API Guide](https://interactivebrokers.github.io/cpwebapi/)

## Prochaines Améliorations

- [ ] Authentification utilisateur
- [ ] Support multi-comptes
- [ ] Alertes de prix
- [ ] Export CSV/PDF des rapports
- [ ] Intégration complète SimplyWallStreet
- [ ] Analyse de diversification
- [ ] Comparaison avec benchmarks (S&P 500, etc.)
