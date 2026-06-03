# E-Motors — Gestion Rebuts

Application PWA de déclaration et suivi des rebuts atelier.

## Stack

- **Next.js 14** (App Router)
- **React 18**
- **TypeScript**
- **localStorage** pour la persistance (V1)

---

## 🚀 Déploiement sur Vercel

### 1. Créer le dépôt GitHub

```bash
git init
git add .
git commit -m "feat: V1 application rebuts"
git remote add origin https://github.com/e-motors-projects/e-motors-scrap.git
git push -u origin main
```

### 2. Connecter à Vercel

1. Aller sur [vercel.com/e-motors-projects](https://vercel.com/e-motors-projects)
2. **Add New → Project**
3. Importer le repo `e-motors-scrap`
4. Framework : **Next.js** (détecté automatiquement)
5. Cliquer **Deploy**

### 3. Domaine personnalisé (optionnel)

Dans Vercel → Settings → Domains → ajouter `rebuts.e-motors.fr`

---

## 💻 Développement local

```bash
npm install
npm run dev
# → http://localhost:3000
```

---

## 📱 Installation PWA (téléphone)

1. Ouvrir l'URL dans Chrome/Safari
2. **"Ajouter à l'écran d'accueil"**
3. L'app se lance en plein écran comme une app native

---

## 🗂 Structure du projet

```
/app
  layout.tsx        → Layout global + fonts
  page.tsx          → Page principale
/components
  ScrapApp.jsx      → Application complète
/public
  manifest.json     → Config PWA
```

---

## 📦 Fonctionnalités V1

- ✅ Déclaration de rebut (utilisateur, référence, ligne, équipe, quantité, motif, photo)
- ✅ Annuler la dernière déclaration (8 secondes)
- ✅ Tableau de bord (aujourd'hui / semaine / mois)
- ✅ Classements lignes et équipes
- ✅ Historique avec filtres et modification
- ✅ Gestion des références (CRUD + photo)
- ✅ Export Excel et CSV
- ✅ PWA installable sur mobile

---

## 🔮 Roadmap

| Phase | Fonctionnalité |
|-------|---------------|
| V1 | localStorage (actuel) |
| V2 | Base de données Vercel Postgres + multi-utilisateurs |
| Phase 2 IA | Détection automatique de référence par photo |
| Phase 3 IA | Comptage automatique des pièces sur photo |
