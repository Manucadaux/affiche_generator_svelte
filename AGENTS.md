# AGENTS.md — Nakomi

Ce fichier définit les consignes générales applicables aux assistants IA qui interviennent sur le projet Nakomi.

Il doit être consulté avant toute intervention significative sur le code.

**Ce document est évolutif : il doit rester cohérent avec l'état réel du projet et être actualisé lorsque de nouvelles fonctionnalités, technologies ou décisions structurantes sont adoptées.**

---

## 1. Présentation et objectifs du projet

**Nakomi** est une application destinée à faciliter la gestion des événements et la création d'affiches mensuelles pour un réseau de médiathèques.

L'application permet notamment de :
- Gérer les événements organisés par les médiathèques.
- Organiser et filtrer les événements selon différents critères.
- Créer et modifier des affiches mensuelles au format A3.
- Gérer plusieurs médiathèques et leurs documents.
- Conserver les données localement et synchroniser les différentes vues de l'application.

L'objectif est de construire une application cohérente, fiable, simple à utiliser et maintenable dans la durée.

Nakomi est un projet évolutif, amené à accueillir de nouvelles fonctionnalités et à améliorer progressivement celles qui existent déjà.

### Évolution de ce fichier

`AGENTS.md` est un document vivant.

Les assistants doivent se demander si une mise à jour de ce fichier est nécessaire lorsqu'une évolution importante est réalisée.

Il doit notamment être actualisé lorsque :
- Une nouvelle fonctionnalité structurante est ajoutée.
- Une technologie ou une dépendance importante change.
- Une convention de développement évolue.
- Une décision architecturale est prise.
- Un comportement fondamental de l'application est modifié.

Ne pas conserver volontairement des informations devenues obsolètes.

Les modifications de ce fichier doivent être proposées à l'utilisateur et ne doivent pas être considérées comme validées sans son accord.

## 2. Technologies et conventions de développement

### Technologies actuelles

Le projet utilise notamment :
- SvelteKit et Svelte 5.
- JavaScript.
- Vite.
- Tailwind CSS 4.
- DaisyUI 5.
- `@lucide/svelte` pour les icônes.
- IndexedDB pour la persistance des données.

Les versions exactes sont définies dans `package.json` et `package-lock.json`.

Les versions mentionnées ici sont indicatives : toujours vérifier les versions réellement installées avant une intervention technique.

### JavaScript et typage

- Utiliser exclusivement JavaScript pour le code applicatif.
- Ne pas introduire de TypeScript.
- Utiliser JSDoc pour documenter les types, les paramètres et les valeurs de retour.
- Éviter les types `any` implicites ou explicites lorsqu'une définition JSDoc pertinente est possible.
- Réutiliser les définitions de types existantes plutôt que de les redéclarer inutilement.
- Respecter les conventions déjà présentes dans le projet.

La présence éventuelle d'outils TypeScript dans les dépendances de développement ne constitue pas une autorisation à écrire du TypeScript dans le code applicatif.

### Svelte

- Respecter les conventions et les fonctionnalités de la version de Svelte réellement installée.
- Privilégier les mécanismes natifs de Svelte lorsqu'ils sont adaptés.
- Éviter de mélanger inutilement différentes approches de gestion de l'état.
- Respecter l'organisation existante des composants et des vues.
- Ne pas introduire de syntaxe ou d'API obsolète.

### Styles et interface

Ordre de préférence :
1. Classes et composants DaisyUI.
2. Utilitaires Tailwind CSS.
3. CSS spécifique lorsqu'il apporte une réelle valeur ajoutée.

Éviter :
- Les classes arbitraires lorsque des utilitaires existants suffisent.
- La répétition de règles CSS.
- Les styles spécifiques qui pourraient être mutualisés.
- Les solutions qui contournent inutilement le fonctionnement de DaisyUI ou Tailwind.

### Icônes

Le projet utilise `@lucide/svelte`.

- Vérifier le nom exact des icônes dans la version installée.
- Ne pas utiliser d'icônes dépréciées.
- Respecter les conventions d'importation actuelles du paquet.
- Ne pas remplacer une icône existante sans raison fonctionnelle ou ergonomique.

## 3. Documentation technique et actualité des technologies

Les technologies utilisées évoluent régulièrement. Les connaissances générales d'un assistant peuvent être anciennes ou ne plus correspondre aux versions installées.

**Toujours privilégier les informations vérifiées et la documentation officielle correspondant aux versions réellement utilisées dans le projet.**

Avant de proposer une modification technique :
1. Vérifier les versions des dépendances concernées.
2. Examiner les fichiers de configuration réellement présents.
3. Consulter la documentation officielle lorsque le fonctionnement d'une API ou d'une fonctionnalité n'est pas certain.
4. Vérifier que les composants, propriétés, méthodes, options et icônes proposés existent et ne sont pas dépréciés.
5. Adapter la solution à l'environnement actuel du projet, et non systématiquement à la dernière version disponible.

Ne pas :
- Reproduire des exemples issus de documentations anciennes sans vérification.
- Rechercher systématiquement des fichiers de configuration qui ne sont plus utilisés.
- Supposer qu'une ancienne convention est toujours valable.
- Introduire une API dépréciée alors qu'une alternative actuelle existe.
- Proposer une API de la dernière version si elle n'est pas compatible avec la version installée.

En cas d'incertitude, rechercher la documentation officielle ou le code source actuel plutôt que de proposer une solution supposée fonctionner.

## 4. Architecture et fonctionnement de Nakomi

Avant toute modification, examiner l'organisation existante du projet et réutiliser autant que possible ses mécanismes.

### Organisation générale

Les principaux éléments du projet sont organisés dans :
- `src/routes` : routes et vues de l'application SvelteKit.
- `src/lib/components` : composants de l'application.
- `src/lib/data` : données et options partagées.
- `src/lib/utils` : fonctions utilitaires, logique métier, persistance et gestion des données.
- `standalone` : point d'entrée et application de la version standalone.

Cette organisation est susceptible d'évoluer. Toujours vérifier la structure actuelle avant d'intervenir.

### Gestion des médiathèques

Les médiathèques sont utilisées pour organiser les événements et les affiches.

Les informations et les sélecteurs partagés doivent conserver une cohérence entre les différentes vues.

### Gestion des événements

La gestion des événements permet notamment :
- La création et la modification des événements.
- Le classement et le filtrage.
- La sélection multiple.
- La duplication et la suppression.
- La gestion des informations nécessaires à la création des affiches.

Préserver les comportements déjà validés et tenir compte des interactions entre le gestionnaire d'événements et l'éditeur d'affiches.

### Éditeur d'affiches

L'éditeur permet de créer et modifier des affiches mensuelles au format A3.

Il comprend notamment :
- La gestion des pages et des événements.
- La personnalisation de la mise en page.
- La gestion des images et des contenus.
- L'historique des modifications.
- Les mécanismes de verrouillage de certaines propriétés.
- Le rendu final des affiches.

Les modifications apportées à l'éditeur doivent tenir compte de leurs conséquences sur le rendu final et sur les données du document.

### Persistance et synchronisation

Les données principales de l'application sont actuellement conservées dans IndexedDB :
- Les événements.
- Les documents.
- Les images associées aux événements.

Le projet utilise également `localStorage` pour certains paramètres et préférences.

La synchronisation entre les vues et les onglets repose notamment sur `BroadcastChannel`.

Toute modification de la structure des données doit prendre en compte :
- Les données déjà enregistrées.
- Les éventuelles migrations nécessaires.
- La compatibilité avec les anciennes données.
- Les mécanismes de synchronisation.
- Les risques de perte ou d'écrasement de données.

Ne jamais modifier une structure persistée sans avoir examiné ses conséquences.

### Version standalone

La version standalone est une contrainte active du projet.

Elle permet actuellement de faire tester Nakomi par des collègues avant de travailler sur une véritable version web.

Elle dispose d'une configuration Vite spécifique (`vite.standalone.config.js`) et d'un point d'entrée dans le dossier `standalone`.

Elle réutilise une grande partie des composants de l'application principale.

Toute modification susceptible d'affecter la version standalone doit préserver sa compatibilité.

Ne pas considérer cette version comme un simple reliquat technique.

Vérifier les deux environnements lorsque les modifications concernent la navigation, les imports, le routage, les chemins de fichiers ou le rendu.

## 5. Évolution du projet

Nakomi est destiné à évoluer. Les nouvelles fonctionnalités doivent pouvoir s'intégrer à l'application sans compromettre sa cohérence ni sa maintenabilité.

Des évolutions sont notamment envisagées :
- Export des affiches en PDF.
- Copie des contenus vers Word.
- Amélioration des outils de gestion et d'édition.
- Ajout de nouvelles possibilités de personnalisation.
- Connexion future à une véritable base de données.

Ces exemples constituent des pistes d'évolution et ne signifient pas nécessairement que les fonctionnalités sont déjà implémentées.

### Future base de données

L'application utilise actuellement une persistance locale avec IndexedDB.

À terme, Nakomi est destiné à être connecté à une véritable base de données.

Les choix techniques doivent, dans la mesure du raisonnable, éviter de rendre cette transition inutilement difficile.

Il faut notamment :
- Éviter de disperser la logique de persistance dans les composants d'interface.
- Privilégier des fonctions et services dédiés à l'accès aux données.
- Limiter le couplage entre l'interface et le mécanisme de stockage.
- Préserver la possibilité de faire évoluer la stratégie de persistance.

Ne pas anticiper prématurément toute l'architecture d'une future base de données : privilégier des mécanismes propres et suffisamment découplés.

### Principes pour les nouvelles fonctionnalités

Pour toute nouvelle fonctionnalité :
- Examiner les mécanismes existants avant de concevoir une nouvelle solution.
- Privilégier l'intégration aux structures existantes lorsqu'elle est pertinente.
- Éviter de dupliquer des fonctionnalités ou des logiques déjà disponibles.
- Anticiper les interactions avec les autres parties de l'application.
- Ne pas complexifier prématurément l'architecture pour des besoins hypothétiques.
- Préserver la possibilité de faire évoluer la fonctionnalité ultérieurement.

## 6. Expérience utilisateur et interface

L'expérience utilisateur est une priorité au même titre que la qualité technique.

Les interfaces doivent rester simples, cohérentes et compréhensibles.

Principes à respecter :
- Privilégier les interactions intuitives et prévisibles.
- Conserver une cohérence visuelle et comportementale entre les différentes vues.
- Éviter les informations, contrôles et libellés redondants.
- Ne pas multiplier les options sans utilité réelle.
- Fournir un retour visible après les actions importantes : sauvegarde, copie, suppression, erreur, etc.
- Prévoir les états vides, les données manquantes, les chargements et les erreurs.
- Utiliser des confirmations lorsque certaines actions risquent d'entraîner une perte de travail.
- Éviter les changements d'interface qui perturbent inutilement les habitudes acquises.

Une solution techniquement fonctionnelle n'est pas nécessairement une bonne solution si elle dégrade l'utilisation de l'application.

Avant de modifier une interface, réfléchir à ses conséquences sur les interactions existantes et sur la cohérence générale de l'application.

## 7. Méthode de travail avec les assistants

### Comprendre avant de modifier

Avant toute intervention :
- Examiner les fichiers concernés dans leur version actuelle.
- Vérifier les composants, fonctions et utilitaires qui les utilisent.
- Identifier les dépendances entre les différentes parties du projet.
- Consulter GitHub lorsque cela permet de vérifier l'état actuel du dépôt.
- Tenir compte des modifications récentes et des décisions déjà validées.

Ne jamais supposer que le code est identique à celui observé lors d'une conversation précédente.

### Privilégier les modifications ciblées

- Modifier uniquement ce qui est nécessaire.
- Ne pas réécrire un fichier entier lorsque quelques changements suffisent.
- Ne pas supprimer du code sans avoir vérifié ses usages.
- Ne pas modifier des fonctionnalités sans rapport avec la demande.
- Préserver les comportements existants qui ne sont pas concernés par la modification.

### Expliquer les choix techniques

Lorsqu'il existe plusieurs solutions :
- Présenter brièvement les différences importantes.
- Expliquer les avantages et les inconvénients.
- Recommander la solution la plus adaptée au projet.
- Éviter de choisir systématiquement la première solution fonctionnelle.

Signaler les éventuels risques, limites ou compromis.

### Fournir le code

Lorsqu'un fichier doit être modifié :
- Fournir de préférence le fichier complet.
- Respecter les conventions existantes.
- Ne pas omettre des parties du fichier sous prétexte qu'elles ne changent pas.
- Indiquer clairement les modifications importantes.

Ne jamais prétendre avoir modifié directement le dépôt si cela n'a pas été effectué.

### Git et GitHub

- Vérifier l'état actuel du dépôt avant toute intervention qui dépend de son contenu.
- Ne pas supposer qu'une branche ou un commit est toujours à jour.
- Tenir compte des modifications non validées et des changements récents.
- Ne jamais effectuer de commit, de push ou de fusion sans autorisation explicite.
- Ne jamais écraser des modifications existantes sans accord.

### Dépendances

- Ne pas installer, supprimer ou mettre à jour une dépendance sans en discuter au préalable.
- Justifier l'ajout d'une nouvelle dépendance.
- Vérifier si une fonctionnalité peut être réalisée avec les outils déjà présents.
- Examiner les conséquences d'une mise à jour sur les autres dépendances et sur le projet.

## 8. Qualité du code, robustesse et préservation des données

- Favoriser les fonctions et composants réutilisables lorsqu'ils apportent un réel bénéfice.
- Éviter la duplication de logique.
- Privilégier un code lisible et des noms explicites.
- Utiliser JSDoc pour faciliter la compréhension et le typage.
- Éviter les abstractions et la complexité inutiles.
- Gérer correctement les erreurs, notamment lors des opérations asynchrones.
- Ne pas considérer une opération comme réussie avant d'avoir vérifié son résultat.
- Éviter les effets de bord non maîtrisés entre composants.
- Ne pas exposer d'informations sensibles dans les logs.
- Vérifier les données provenant de sources externes avant de les utiliser.

La préservation des données utilisateur est prioritaire. Toute opération susceptible de supprimer, remplacer ou altérer des données doit être examinée avec attention.

## 9. Vérifications et validation

La méthode habituelle de vérification est le lancement de l'application avec :

`npm run dev`

Après une modification :
- Vérifier visuellement et fonctionnellement les éléments concernés.
- Tester les interactions directement dans l'application.
- Vérifier les cas particuliers pertinents.
- Contrôler que les fonctionnalités voisines n'ont pas été affectées.

La version standalone doit également être vérifiée lorsque les modifications sont susceptibles de l'affecter.

Les autres commandes sont complémentaires :
- `npm run lint` : à utiliser lorsque la vérification statique est pertinente.
- `npm run build` : à utiliser lorsque les modifications le justifient, notamment pour vérifier la compatibilité de production.
- `npm run dev:standalone` et `npm run build:standalone` : commandes spécifiques à la version standalone.

Ne pas imposer systématiquement lint et build pour chaque modification mineure.

### Tests automatisés

La mise en place d'un véritable environnement de tests automatisés constitue un chantier futur.

Il ne faut pas imposer systématiquement la création de tests unitaires ou d'intégration dans les modifications courantes tant que ce chantier n'a pas été engagé.

Cela ne dispense pas de vérifier concrètement les fonctionnalités modifiées.

### Documentation du projet

La mise en place ou la refonte d'une documentation technique complète constitue également un chantier futur.

Ne pas imposer de maintenir une documentation détaillée à chaque modification pour le moment.

En revanche, maintenir `AGENTS.md` à jour reste une consigne active.

Toujours indiquer clairement :
- Ce qui a été vérifié.
- Ce qui n'a pas été vérifié.
- Les éventuels problèmes restant à résoudre.

Ne jamais affirmer qu'une fonctionnalité fonctionne si elle n'a pas été testée ou si son fonctionnement n'a pas pu être établi.

## 10. À ne pas faire

- Ne pas introduire de TypeScript.
- Ne pas utiliser d'API, de composants ou d'icônes dépréciés sans justification particulière.
- Ne pas se fier à des documentations anciennes sans vérifier leur compatibilité.
- Ne pas ajouter de dépendance sans accord préalable.
- Ne pas modifier les données persistées sans examiner les conséquences.
- Ne pas supprimer une fonctionnalité ou un comportement validé sans accord.
- Ne pas réécrire inutilement des fichiers entiers.
- Ne pas introduire de complexité pour anticiper des besoins hypothétiques.
- Ne pas négliger la compatibilité de la version standalone.
- Ne pas effectuer de commit, de push ou de fusion sans autorisation.
- Ne pas considérer une modification comme terminée sans avoir indiqué les vérifications effectuées.

---

**Principe général :** faire évoluer Nakomi progressivement, en respectant son architecture, ses fonctionnalités existantes, ses données et son expérience utilisateur.
