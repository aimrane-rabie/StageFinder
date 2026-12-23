# Table des Matières
- [Introduction](#introduction)
- [Architecture technique du projet](#architecture-technique-du-projet)
- [Prérequis](#prérequis)
- [Installation et démarrage](#installation-et-démarrage)
  - [Backend](#backend)
  - [Frontend](#frontend)
  - [Variables d'environnement principales](#variables-denvironnement-principales)
- [Partie Backend](#partie-backend)
  - [Modèle de données](#modèle-de-données)
  - [Authentification et autorisation](#authentification-et-autorisation)
  - [Offres de stage](#offres-de-stage)
  - [Score de compatibilité](#score-de-compatibilité)
  - [Candidatures](#candidatures)
  - [Gestion des CV](#gestion-des-cv)
  - [Messagerie, recommandations et tableaux de bord](#messagerie-recommandations-et-tableaux-de-bord)
  - [Sécurité](#sécurité)
- [Partie Front-end (React)](#partie-front-end-react)
  - [Routage et protection des pages](#routage-et-protection-des-pages)
  - [Communication avec l'API](#communication-avec-lapi)
  - [Espace public](#espace-public)
  - [Espace étudiant](#espace-étudiant)
  - [Espace entreprise](#espace-entreprise)
  - [Messagerie](#messagerie)
- [Tests](#tests)

# Introduction

**StageFinder** est une application web full-stack de recherche de stages. Les étudiants découvrent des offres, postulent et suivent leurs candidatures. Les entreprises publient des offres, examinent les candidats et gèrent le processus de recrutement. L'application propose un score de compatibilité transparent, le suivi du statut des candidatures et une messagerie entre étudiants et entreprises.

# Architecture technique du projet

![Architecture technique](captures/architecture.png)

Le frontend React communique avec une API REST Express. En développement, Vite redirige les requêtes `/api` vers `http://localhost:5000`. Les données sont enregistrées dans MongoDB et les CV sont stockés en local ou sur un service compatible S3.

```
StageFinder/
├── backend/     # API Express : config, controllers, middleware, models, routes, services, validators, tests
├── frontend/    # Application React : api, components, context, hooks, pages, schemas, utils
└── shared/      # Catalogue des compétences utilisé par le frontend et le backend
```

# Prérequis

![JavaScript](https://img.shields.io/badge/JavaScript-yellow?style=for-the-badge&logo=javascript&logoColor=white)
![React](https://img.shields.io/badge/React-blue?style=for-the-badge&logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-blueviolet?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-green?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-black?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-brightgreen?style=for-the-badge&logo=mongodb&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-orange?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![Zod](https://img.shields.io/badge/Zod-3E67B1?style=for-the-badge&logo=zod&logoColor=white)
![Axios](https://img.shields.io/badge/Axios-5A29E4?style=for-the-badge&logo=axios&logoColor=white)
![Git](https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white)

- Node.js 20 ou plus récent
- npm
- MongoDB (cluster Atlas ou instance locale)

# Installation et démarrage

```bash
git clone https://github.com/aimrane-rabie/StageFinder.git
cd StageFinder
```

## Backend

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Avant de démarrer, renseignez `MONGO_URI` et `JWT_SECRET` dans `backend/.env`. L'API est disponible sur `http://localhost:5000` (vérification : `http://localhost:5000/api/health`).

## Frontend

Dans un second terminal, depuis la racine du projet :

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

L'application est disponible sur `http://localhost:5173`.

## Variables d'environnement principales

| Variable | Rôle | Valeur par défaut |
| --- | --- | --- |
| `PORT` | Port de l'API | `5000` |
| `MONGO_URI` | Connexion à MongoDB (obligatoire) | aucune |
| `JWT_SECRET` | Clé de signature des JWT (obligatoire) | aucune |
| `JWT_EXPIRES_IN` | Durée de vie du jeton | `7d` |
| `CLIENT_URL` | Origines autorisées par CORS | `http://localhost:5173` |
| `STORAGE_DRIVER` | Stockage des CV : `local` ou `s3` | `local` |
| `RESUME_MAX_MB` | Taille maximale d'un CV (Mo) | `5` |
| `VITE_API_URL` | URL de l'API côté frontend | `/api` |

Les variables `S3_*` nécessaires au stockage S3 sont listées dans `backend/.env.example`.

# Partie Backend

## Modèle de données

| Collection | Contenu |
| --- | --- |
| `User` | Étudiants et entreprises (rôle `student` ou `company`) |
| `Internship` | Offres de stage (`open` ou `closed`) |
| `Application` | Candidatures, score, historique des statuts, copie des informations du CV |
| `Conversation` | Conversation entre deux participants |
| `Message` | Messages et état de lecture |

## Authentification et autorisation

L'API utilise des jetons **JWT** et des mots de passe hachés avec **bcryptjs**. Un jeton émis avant un changement de mot de passe est refusé. Le middleware `authorize` limite ensuite l'accès selon le rôle :

```js
const authorize = (...allowedRoles) => (req, _res, next) => {
  if (!req.user) {
    return next(new AppError("Authentication required", 401));
  }

  if (!allowedRoles.includes(req.user.role)) {
    return next(new AppError("You do not have permission to perform this action", 403));
  }

  return next();
};
```

![Inscription](captures/register.png)

![Connexion](captures/login.png)

## Offres de stage

| Méthode | Route | Accès |
| --- | --- | --- |
| GET | `/api/internships` | Public |
| GET | `/api/internships/:id` | Public |
| POST | `/api/internships` | Entreprise |
| GET | `/api/internships/mine` | Entreprise |
| PATCH / DELETE | `/api/internships/:id` | Entreprise propriétaire |

La suppression d'une offre supprime aussi ses candidatures.

## Score de compatibilité

Le score sur 100 combine les compétences (70 points), la ville (20 points) et la disponibilité de l'offre (10 points).

```js
  const skillRatio = requiredSkills.length > 0 ? matchedSkills.length / requiredSkills.length : 0;
  const cityMatch = Boolean(
    student.city &&
      internship.city &&
      normalizeSkill(student.city) === normalizeSkill(internship.city),
  );
  const isAvailable = internship.status === "open";
  const skillPoints = Math.round(skillRatio * SKILL_WEIGHT);
  const cityPoints = cityMatch ? CITY_WEIGHT : 0;
  const availabilityPoints = isAvailable ? AVAILABILITY_WEIGHT : 0;
  const percentage = Math.min(skillPoints + cityPoints + availabilityPoints, 100);
```

## Candidatures

Chaque candidature suit des transitions de statut contrôlées. Un index unique empêche de postuler deux fois à la même offre.

```js
export const ALLOWED_TRANSITIONS = {
  sent: ["viewed", "rejected"],
  viewed: ["interview", "rejected"],
  interview: ["accepted", "rejected"],
  accepted: [],
  rejected: [],
};
```

| Méthode | Route | Accès |
| --- | --- | --- |
| POST | `/api/applications` | Étudiant |
| GET | `/api/applications/mine` | Étudiant |
| GET | `/api/applications/company` | Entreprise |
| GET | `/api/applications/internship/:internshipId` | Entreprise propriétaire |
| GET | `/api/applications/:id` | Étudiant ou entreprise concernés |
| GET | `/api/applications/:id/resume` | Étudiant ou entreprise concernés |
| PATCH | `/api/applications/:id/status` | Entreprise propriétaire |

## Gestion des CV

Les CV sont au format PDF (5 Mo par défaut). Le serveur vérifie la signature du fichier, pas seulement son type déclaré :

```js
const PDF_HEADER = "%PDF-";

const hasPdfSignature = (buffer) =>
  Buffer.isBuffer(buffer) &&
  buffer.length >= PDF_HEADER.length &&
  buffer.subarray(0, PDF_HEADER.length).toString("ascii") === PDF_HEADER;
```

Chaque candidature conserve une copie (`resumeSnapshot`) des références du CV envoyé. Un remplacement ultérieur du CV ne modifie pas les candidatures déjà envoyées.

## Messagerie, recommandations et tableaux de bord

| Méthode | Route | Rôle |
| --- | --- | --- |
| GET / POST | `/api/conversations` | Lister ou démarrer une conversation |
| GET / POST | `/api/conversations/:id/messages` | Lire ou envoyer des messages |
| GET | `/api/recommendations` | Offres classées par score pour l'étudiant |
| GET | `/api/dashboard/student` | Tableau de bord étudiant |
| GET | `/api/dashboard/company` | Tableau de bord entreprise |

## Sécurité

- En-têtes HTTP sécurisés avec **Helmet**
- **CORS** limité aux origines configurées
- Limitation du nombre de requêtes sur l'authentification, l'envoi de CV et plusieurs écritures
- Validation des données avec **Zod** et gestion centralisée des erreurs
- Vérification du propriétaire pour les offres, candidatures et conversations

# Partie Front-end (React)

## Routage et protection des pages

Les espaces `/student` et `/company` sont réservés au rôle correspondant :

```jsx
export const ProtectedRoute = ({ allowedRoles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <PageLoader label="Restoring your session" />;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={roleHome(user.role)} replace />;
  }

  return <Outlet />;
};
```

## Communication avec l'API

Un intercepteur Axios ajoute le jeton à chaque requête :

```js
api.interceptors.request.use((config) => {
  const token = tokenStorage.get();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});
```

## Espace public

- **Page d'accueil**

![Page d'accueil](captures/accueil.png)

- **Recherche d'offres avec filtres**

![Liste des offres](captures/offres.png)

## Espace étudiant

- **Tableau de bord**

![Tableau de bord étudiant](captures/etudiant-dashboard.png)

- **Profil, compétences et CV**

![Profil étudiant](captures/etudiant-profil.png)

- **Recommandations**

![Recommandations](captures/etudiant-recommandations.png)

- **Détail d'une offre et candidature**

![Détail d'une offre](captures/offre-detail.png)

- **Suivi des candidatures**

![Mes candidatures](captures/etudiant-candidatures.png)

![Détail d'une candidature](captures/candidature-detail.png)

## Espace entreprise

- **Tableau de bord**

![Tableau de bord entreprise](captures/entreprise-dashboard.png)

- **Publication et gestion des offres**

![Nouvelle offre](captures/entreprise-nouvelle-offre.png)

![Gestion des offres](captures/entreprise-offres.png)

- **Gestion des candidats**

![Liste des candidats](captures/entreprise-candidats.png)

![Détail d'un candidat](captures/entreprise-candidat-detail.png)

## Messagerie

![Messagerie](captures/messagerie.png)

# Tests

Les tests d'intégration utilisent le lanceur de tests de Node.js et Supertest :

```bash
cd backend
npm test
```

Ils utilisent la base isolée `stagefinder_test` du serveur défini dans `MONGO_URI`, et la suppriment avant et après l'exécution. N'utilisez pas un serveur de production.

![Résultat des tests](captures/tests.png)

Pour vérifier la compilation du frontend :

```bash
cd frontend
npm run build
```
