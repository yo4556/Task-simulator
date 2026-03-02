# Bienvenue dans mon rendu d'exercice

Ceci est un projet [Expo](https://expo.dev) créé avec [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

# Prérequis :

- Docker (Docker desktop dans mon cas)
- Application mobile Expo Go

---

# Pour commencer

### 1. Configurez la variable d'environnement

Créez un fichier `.env` à la racine du projet et ajoutez votre adresse IP locale : `ICI IPv4 : 10.152.3.108` (vous pouvez la trouver avec `ifconfig` ou `ipconfig`) :
![alt text](exemple.png)

```text
# IP de ma machine, à adapter à votre machine
EXPO_PUBLIC_DEV_MACHINE_IP=XX.XX.XX.XX
```

### 2. Installer les dépendances

```bash
docker compose up -d
npm install
```

### 3. Lancer l'application

```bash
npx expo start
```

### 4. Lancer le serveur backend

```bash
cd backend
npm install
node server.js
```

---

# Utilisation

Dans le terminal, vous trouverez des options pour ouvrir l’application sur :

- [Émulateur Android](https://docs.expo.dev/workflow/android-studio-emulator/)
- [Simulateur iOS](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go) (mes tests ont été réalisés avec Expo Go)

---

# Logique

## 1. Backend (`server.js`)

Le serveur **Node.js et MongoDB** gèrent la BDD et la simulation du multi-user.

- **Modèle de Données** :
  Utilise **Mongoose** pour définir une tâche avec :
  - un **titre**
  - un **statut**
  - une **date de création**
    Un **index** est placé sur `createdAt` pour optimiser les performances dans le temps (Confusion de doublon).

- **API de Récupération (`GET /tasks`)** :
  Implémente un filtrage par date via le paramètre `after`.
  Cela permet au client de ne demander que les tâches créées après sa dernière mise à jour, limitant ainsi le volume de données transférées.

- **Simulateur (`POST /simulate`)** :
  Lance un processus asynchrone qui génère 10 tâches aléatoires, 1 tâche toutes les 5 secondes, simulant l'activité d'autres utilisateurs sur l'app.

---

## 2. Service API (`api.js`)

Ce fichier sert d'**intermédiaire** entre le front et le back.

- **Configuration** :
  Centralise l'URL de base (utilisant le `.env` pour l'IP de la machine de développement).

- **Encapsulation** :
  Regroupe les appels `fetch` dans l'objet `taskService`.
  La méthode `getTasks` gère la construction de l'URL avec ou sans le filtre `afterDate`, facilitant ainsi la maintenance du code.

---

## 3. Frontend (`index.tsx`)

L'interface **React Native** est conçue pour être fluide et économe en ressources.

- **Synchronisation Automatique** :
  Un `setInterval` appelle la fonction `loadTasks` toutes les 5 secondes.

- **Optimisation du Rendu** :
  - **Récupération Incrémentale** :
    Le composant garde en mémoire la date de la tâche la plus récente via un `useRef` (`lastDate`).
    Il ne demande au serveur que les éléments plus récents que cette date.

  - **Gestion de l'État** :
    Les nouvelles tâches sont fusionnées avec l'état existant (`setTasks`) en filtrant les doublons éventuels, évitant ainsi de recharger toute la liste.

  - **Performance** :
    Le tri des tâches par date (plus récentes en haut) est mémorisé via `useMemo` pour ne se déclencher que si la liste des tâches change réellement.

- **Interface Utilisateur** :
  Utilise une `FlatList` pour un défilement performant, avec une **coloration dynamique des cartes** basée sur leur statut :
  - Gris pour **Todo**
  - Bleu pour **In Progress**
  - Vert pour **Done**

---

# Bonus Réalisés

- **Coloration visuelle selon le statut** :
  Un système de **styles dynamiques** affiche les tâches en fonction de leur statut :
  - Gris pour `todo`
  - Bleu pour `in_progress`
  - Vert pour `done`
    Cette logique est directement implémentée dans `index.tsx` via l'objet `styles` et la fonction `renderItem`.

- **Tri côté client** :
  Les tâches sont affichées **les plus récentes en haut de la liste**.
  Pour optimiser les performances, le tri est mémorisé grâce au hook `useMemo`, ce qui évite de recalculer inutilement si la liste n’a pas changé.

- **Optimisation de l'indexation (Backend)** :
  L’utilisation d’un **index sur `createdAt`** dans le schéma Mongoose améliore considérablement la vitesse de récupération des données, respectant ainsi les objectifs de performance listés dans les bonus.
