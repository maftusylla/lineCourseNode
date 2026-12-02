# Données de démonstration LineCourse

Le seeder `20261202110000-demo-complete-platform.cjs` ajoute un catalogue de démonstration sans supprimer ni modifier les données existantes. Il est conçu pour être relancé sans doublons grâce à des UUID stables et à des clés naturelles contrôlées.

## Exécution

Vérifier que `.env` cible bien une base locale de développement (`NODE_ENV=development`) avant de lancer :

```bash
npx sequelize-cli db:seed --seed 20261202110000-demo-complete-platform.cjs
```

Le seeder ne doit pas être exécuté contre une base de production. `db:reset`, `db:drop` et toute commande de suppression sont hors procédure.

## Comptes de démonstration

Les comptes nouvellement créés par ce seeder utilisent le mot de passe commun : `LineCourseDemo123!`. Ce mot de passe ne s’applique pas aux comptes de démonstration déjà présents et n’est jamais réécrit par le seeder.

- Administrateurs : `admin1@linecourse.test`, `admin2@linecourse.test`
- Enseignants : `professeur1@linecourse.test` à `professeur10@linecourse.test`
- Apprenants : `apprenant1@linecourse.test` à `apprenant40@linecourse.test`

Le mot de passe est enregistré uniquement sous forme de hash bcrypt dans la base. Les comptes existants ne sont ni remplacés ni modifiés.


## Cibles et lignes effectivement insérées

Les quantités cibles ci-dessous correspondent à une première exécution complète sur une base ne contenant aucune donnée de démonstration préexistante. Le seeder ne force pas ces quantités : il insère uniquement les lignes manquantes. En présence de données déjà existantes, le nombre de lignes effectivement insérées peut donc être inférieur, voire nul.

| Donnée | Cible première exécution complète | Lignes effectivement insérées |
| --- | ---: | ---: |
| Administrateurs | 2 | Variable, jusqu’à 2 |
| Enseignants | 10 | Variable, jusqu’à 10 |
| Apprenants | 40 | Variable, jusqu’à 40 |
| Formations | 36 : 24 publiées, 8 brouillons, 4 archivées | Variable, jusqu’à 36 |
| Modules | 144 | Variable, jusqu’à 144 |
| Leçons | 576 | Variable, jusqu’à 576 |
| Inscriptions | 156 | Variable, jusqu’à 156 |
| Progressions | 976 théoriques | Variable selon les progressions déjà présentes |
| Sessions Live | 12 : 8 terminées, 4 planifiées | Variable, jusqu’à 12 |
| Demandes visiteurs | 24 : 8 acceptées, 8 refusées, 8 en attente | Variable, jusqu’à 24 |
| Présences | 32 | Variable, jusqu’à 32 |

Ces quantités décrivent les lignes propres au namespace `LineCourse Démo` / `linecourse-demo`. La projection théorique de 976 progressions repose sur 156 inscriptions et quatre profils : 60 inscriptions sans progression, 12 commencées avec 2 leçons, 49 avancées avec 8 leçons et 35 terminées avec 16 leçons, soit `60×0 + 12×2 + 49×8 + 35×16 = 976`. Il s’agit d’une cible de planification, pas d’une garantie du nombre de lignes ajoutées lors d’une relance. Les totaux globaux incluront les données déjà présentes.

Pour contrôler les totaux après exécution :

```sql
SELECT role, COUNT(*) FROM users
WHERE email LIKE '%@linecourse.test' GROUP BY role;
SELECT status, COUNT(*) FROM courses
WHERE titre LIKE 'LineCourse Démo — %' GROUP BY status;
SELECT COUNT(*) FROM modules m JOIN courses c ON c.id = m.course_id
WHERE c.titre LIKE 'LineCourse Démo — %';
SELECT COUNT(*) FROM lessons l JOIN modules m ON m.id = l.module_id
JOIN courses c ON c.id = m.course_id WHERE c.titre LIKE 'LineCourse Démo — %';
SELECT COUNT(*) FROM live_sessions WHERE room_name LIKE 'linecourse-demo-%';
SELECT COUNT(*) FROM live_guests g JOIN live_sessions s ON s.id = g.live_session_id
WHERE s.room_name LIKE 'linecourse-demo-%';
SELECT COUNT(*) FROM live_presences WHERE participant_sid LIKE 'linecourse-demo-presence-%';
```

## Limites volontaires

- Les sessions Live sont uniquement `ended` ou `scheduled` ; aucune session `live` n’est simulée.
- Aucune salle LiveKit n’est créée et aucun jeton LiveKit ou jeton invité n’est généré.
- Les présences et invités sont des historiques de démonstration rattachés à des sessions terminées.
- Les images utilisent des URLs publiques Unsplash compatibles avec l’affichage frontend ; elles dépendent de la disponibilité de ce service externe.

Ce README décrit l’exécution attendue et ne constitue pas une preuve d’exécution réussie. Après exécution, contrôler les quantités et les relations avec les requêtes `SELECT` ci-dessus ; aucune exécution réussie n’est revendiquée par ce fichier.
