'use strict'

const { createHash } = require('node:crypto')
const bcrypt = require('bcryptjs')

// This seeder only adds records whose natural keys carry the linecourse-demo prefix.
// It never updates or deletes existing application data.

function stableUuid(value) {
  const hex = createHash('sha256').update(`linecourse-demo:${value}`).digest('hex')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-${((parseInt(hex.slice(16, 18), 16) & 0x3f) | 0x80).toString(16).padStart(2, '0')}${hex.slice(18, 20)}-${hex.slice(20, 32)}`
}

const imageUrls = {
  web: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200&auto=format&fit=crop',
  javascript: 'https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=1200&auto=format&fit=crop',
  react: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=1200&auto=format&fit=crop',
  node: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&auto=format&fit=crop',
  database: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=1200&auto=format&fit=crop',
  python: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=1200&auto=format&fit=crop',
  data: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&auto=format&fit=crop',
  security: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=1200&auto=format&fit=crop',
  linux: 'https://images.unsplash.com/photo-1629654297299-c8506221ca97?w=1200&auto=format&fit=crop',
  network: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1200&auto=format&fit=crop',
  git: 'https://images.unsplash.com/photo-1556075798-4825dfaaf498?w=1200&auto=format&fit=crop',
  docker: 'https://images.unsplash.com/photo-1605745341112-85968b19335b?w=1200&auto=format&fit=crop',
}

const tracks = {
  web: {
    modules: [
      ['Fondations de l’interface', ['Le rôle du navigateur', 'Structure sémantique', 'Responsive design', 'Atelier de mise en page']],
      ['Composants visuels', ['Découper une page', 'États et variantes', 'Accessibilité des composants', 'Construire une bibliothèque']],
      ['Données et interactions', ['Événements utilisateur', 'Formulaires robustes', 'Appels HTTP', 'Gestion des erreurs']],
      ['Projet de synthèse', ['Cadrer le besoin', 'Organiser les fichiers', 'Tester le parcours', 'Publier le projet']],
    ],
  },
  javascript: {
    modules: [
      ['Syntaxe moderne', ['Variables et types', 'Conditions et boucles', 'Fonctions réutilisables', 'Modules ES']],
      ['Objets et collections', ['Tableaux et méthodes', 'Objets et prototypes', 'Map et Set', 'Déstructuration']],
      ['Asynchronisme', ['Promesses', 'async et await', 'Appels réseau', 'Gestion des erreurs']],
      ['Projet JavaScript', ['Concevoir une fonctionnalité', 'Manipuler le DOM', 'Écrire des tests', 'Livrer une version stable']],
    ],
  },
  react: {
    modules: [
      ['Découvrir React', ['Pourquoi React', 'Installer un projet', 'Comprendre JSX', 'Premier composant']],
      ['Composants et props', ['Composants fonctionnels', 'Props et composition', 'Rendu conditionnel', 'Listes et clés']],
      ['Hooks essentiels', ['useState', 'useEffect', 'Hooks personnalisés', 'Éviter les rendus inutiles']],
      ['Application finale', ['Formulaires React', 'Navigation', 'Chargement des données', 'Préparer la mise en production']],
    ],
  },
  node: {
    modules: [
      ['Écosystème Node.js', ['Le runtime Node.js', 'Modules et npm', 'Configuration du projet', 'Lire et écrire des fichiers']],
      ['Express et API REST', ['Créer un serveur', 'Routes et contrôleurs', 'Middleware', 'Réponses HTTP']],
      ['Données et sécurité', ['Connecter une base', 'Valider les entrées', 'Authentifier les utilisateurs', 'Centraliser les erreurs']],
      ['API production-ready', ['Tester les endpoints', 'Documenter une API', 'Observabilité', 'Déployer le service']],
    ],
  },
  database: {
    modules: [
      ['Modèle relationnel', ['Tables et colonnes', 'Clés et contraintes', 'Relations', 'Normalisation']],
      ['Requêtes SQL', ['SELECT et filtres', 'Jointures', 'Agrégations', 'Sous-requêtes']],
      ['Écriture et migrations', ['INSERT et UPDATE', 'Transactions', 'Migrations versionnées', 'Seeders maîtrisés']],
      ['Fiabilité des données', ['Index', 'Plans d’exécution', 'Sauvegardes', 'Atelier de conception']],
    ],
  },
  python: {
    modules: [
      ['Premiers programmes', ['Installer Python', 'Variables et types', 'Conditions', 'Boucles']],
      ['Fonctions et objets', ['Définir une fonction', 'Portée et modules', 'Classes', 'Exceptions']],
      ['Données en Python', ['Listes et dictionnaires', 'Lire un fichier', 'Transformer des données', 'Écrire des tests']],
      ['Projet Python', ['Organiser le code', 'Gérer les dépendances', 'Automatiser une tâche', 'Partager le projet']],
    ],
  },
  data: {
    modules: [
      ['Démarche data', ['Question métier', 'Collecte des données', 'Qualité des données', 'Premières statistiques']],
      ['Analyse avec Python', ['Charger un jeu de données', 'Nettoyer les valeurs', 'Explorer les distributions', 'Visualiser les tendances']],
      ['Machine learning', ['Features et cible', 'Séparer les données', 'Entraîner un modèle', 'Évaluer les résultats']],
      ['Restitution', ['Choisir un graphique', 'Raconter une analyse', 'Documenter les limites', 'Présenter une recommandation']],
    ],
  },
  security: {
    modules: [
      ['Principes de sécurité', ['Confidentialité et intégrité', 'Gestion des identités', 'Moindre privilège', 'Modèle de menace']],
      ['Sécurité applicative', ['Valider les entrées', 'Gérer les secrets', 'Prévenir les injections', 'Sécuriser les sessions']],
      ['Surveillance et réponse', ['Journaliser utilement', 'Détecter un incident', 'Réagir à une alerte', 'Préserver les preuves']],
      ['Atelier de durcissement', ['Analyser une API', 'Corriger une faiblesse', 'Vérifier une configuration', 'Rédiger un plan d’action']],
    ],
  },
  ops: {
    modules: [
      ['Environnement Linux', ['Shell et fichiers', 'Processus', 'Permissions', 'Services']],
      ['Réseaux et systèmes', ['Adresses IP', 'DNS et HTTP', 'Logs système', 'Diagnostic réseau']],
      ['Conteneurs et livraison', ['Images Docker', 'Volumes et réseaux', 'Pipeline CI', 'Déploiement contrôlé']],
      ['Projet d’exploitation', ['Définir une architecture', 'Automatiser une tâche', 'Surveiller le service', 'Documenter l’exploitation']],
    ],
  },
}

// These catalogue subjects share the same operational learning structure.
tracks.linux = tracks.ops
tracks.network = tracks.ops
tracks.git = tracks.ops
tracks.docker = tracks.ops

const courses = [
  ['HTML et CSS : les fondamentaux', 'web'], ['JavaScript moderne', 'javascript'], ['React pour débutants', 'react'], ['React avancé et architecture', 'react'],
  ['Node.js et Express', 'node'], ['Création d’API REST', 'node'], ['Développement Full Stack', 'web'], ['Authentification et sécurité Web', 'security'],
  ['Introduction à SQL', 'database'], ['MySQL de zéro à avancé', 'database'], ['Modélisation des bases de données', 'database'], ['Sequelize et migrations', 'database'],
  ['Optimisation des requêtes SQL', 'database'], ['Python débutant', 'python'], ['Python avancé', 'python'], ['Algorithmique', 'javascript'],
  ['Structures de données', 'javascript'], ['Programmation orientée objet', 'python'], ['Java pour débutants', 'javascript'], ['Introduction à la Data Science', 'data'],
  ['Analyse de données avec Python', 'data'], ['Introduction au Machine Learning', 'data'], ['Fondamentaux de l’intelligence artificielle', 'data'], ['Linux pour développeurs', 'linux'],
  ['Administration système', 'ops'], ['Réseaux informatiques', 'network'], ['Introduction à la cybersécurité', 'security'], ['Bonnes pratiques de sécurité des applications', 'security'],
  ['React Native', 'react'], ['Git et GitHub', 'git'], ['Docker pour développeurs', 'docker'], ['CI/CD avec des projets modernes', 'ops'],
  ['Méthodes agiles pour les équipes techniques', 'web'], ['Tests automatisés JavaScript', 'javascript'], ['Architecture backend Node.js', 'node'], ['Observabilité des applications', 'ops'],
]

const teacherNames = ['Awa Ndiaye', 'Mamadou Ba', 'Khadija Sow', 'Ousmane Diop', 'Ndeye Fall', 'Cheikh Seck', 'Mariama Kane', 'Saliou Sy', 'Rokhaya Faye', 'Alioune Thiam']
const learnerNames = ['Aïssatou Diène', 'Moussa Seck', 'Fatou Bâ', 'Ibrahima Ndiaye', 'Aminata Sarr', 'Abdoulaye Fall', 'Sokhna Diop', 'Modou Kane', 'Astou Sy', 'Pape Faye', 'Coumba Diallo', 'Lamine Sow', 'Nafissatou Ba', 'Oumar Cissé', 'Mame Diarra Seck', 'Serigne Fall', 'Adama Ndiaye', 'Kiné Diop', 'Babacar Sarr', 'Hawa Kane', 'Moussa Diallo', 'Ndeye Marie Ba', 'Cheikh Fall', 'Awa Seck', 'Mamadou Sarr', 'Fatoumata Sy', 'Ibrahima Cissé', 'Seynabou Diop', 'Aliou Faye', 'Khady Ndiaye', 'Ousmane Sarr', 'Maimouna Kane', 'Boubacar Ba', 'Sokhna Seck', 'Malick Fall', 'Ndeye Astou Sy', 'Rama Diop', 'El Hadji Sarr', 'Marième Faye', 'Demo Sans Inscription']

function courseStatus(index) {
  if (index >= 32) return 'archived'
  if (index >= 24) return 'draft'
  return 'published'
}

function isValidDate(value) {
  return value !== null && value !== undefined && !Number.isNaN(new Date(value).getTime())
}

async function selectByEmails(queryInterface, emails, transaction) {
  const placeholders = emails.map(() => '?').join(', ')
  return queryInterface.sequelize.query(
    `SELECT id, email, name, role FROM users WHERE email IN (${placeholders})`,
    { replacements: emails, type: queryInterface.sequelize.QueryTypes.SELECT, transaction },
  )
}

module.exports = {
  async up(queryInterface) {
    const transaction = await queryInterface.sequelize.transaction()
    try {
      const now = new Date()
      const passwordHash = await bcrypt.hash('LineCourseDemo123!', 12)
      const adminEmails = ['admin1@linecourse.test', 'admin2@linecourse.test']
      const teacherEmails = teacherNames.map((_, index) => `professeur${index + 1}@linecourse.test`)
      const learnerEmails = learnerNames.map((_, index) => `apprenant${index + 1}@linecourse.test`)
      const allEmails = [...adminEmails, ...teacherEmails, ...learnerEmails]
      const existingUsers = await selectByEmails(queryInterface, allEmails, transaction)
      const expectedRoles = new Map([
        ...adminEmails.map((email) => [email, 'admin']),
        ...teacherEmails.map((email) => [email, 'teacher']),
        ...learnerEmails.map((email) => [email, 'learner']),
      ])
      for (const user of existingUsers) {
        const expectedRole = expectedRoles.get(user.email)
        if (user.role !== expectedRole) {
          throw new Error(
            `Compte de démonstration ${user.email} déjà présent avec le rôle « ${user.role} » ; rôle attendu : « ${expectedRole} ». Aucune modification n’a été effectuée.`,
          )
        }
      }
      const existingEmails = new Set(existingUsers.map((user) => user.email))
      const usersToInsert = []
      const addUser = (email, name, role) => {
        if (existingEmails.has(email)) return
        usersToInsert.push({
          id: stableUuid(`user:${email}`), name, email, password_hash: passwordHash, role,
          is_active: true, email_verified_at: now, auth_version: 1,
          failed_login_attempts: 0, locked_until: null, last_login_at: null,
          password_changed_at: now, created_at: now, updated_at: now,
        })
      }
      adminEmails.forEach((email, index) => addUser(email, `Administrateur Démo ${index + 1}`, 'admin'))
      teacherEmails.forEach((email, index) => addUser(email, teacherNames[index], 'teacher'))
      learnerEmails.forEach((email, index) => addUser(email, learnerNames[index], 'learner'))
      if (usersToInsert.length) await queryInterface.bulkInsert('users', usersToInsert, { transaction })

      const users = await selectByEmails(queryInterface, allEmails, transaction)
      const userByEmail = new Map(users.map((user) => [user.email, user]))
      const teacherByIndex = teacherEmails.map((email) => userByEmail.get(email))
      const learnerByIndex = learnerEmails.map((email) => userByEmail.get(email))
      if (teacherByIndex.some((user) => !user) || learnerByIndex.some((user) => !user)) {
        throw new Error('Impossible de retrouver tous les comptes de démonstration.')
      }

      const existingCourses = await queryInterface.sequelize.query(
        `SELECT id, titre, user_id, status, image_url, created_at, updated_at, deleted_at FROM courses WHERE titre LIKE 'LineCourse Démo — %'`,
        { type: queryInterface.sequelize.QueryTypes.SELECT, transaction },
      )
      const deletedDemoCourses = existingCourses.filter((course) => course.deleted_at !== null)
      if (deletedDemoCourses.length > 0) {
        const titles = deletedDemoCourses.map((course) => course.titre).join(', ')
        throw new Error(
          `Formations de démonstration supprimées détectées (${titles}). Elles ne seront pas réutilisées silencieusement. Restaurez-les ou nettoyez-les manuellement avant de relancer le seeder.`,
        )
      }
      const courseByKey = new Map(existingCourses.map((course) => [`${course.user_id}:${course.titre}`, course]))
      const courseRows = []
      const courseRecords = []
      courses.forEach(([titre, track], index) => {
        const owner = teacherByIndex[index % teacherByIndex.length]
        const fullTitle = `LineCourse Démo — ${titre}`
        const existing = courseByKey.get(`${owner.id}:${fullTitle}`)
        if (existing) return courseRecords.push({ ...existing, track, index })
        const record = {
          id: stableUuid(`course:${index}:${fullTitle}`), titre: fullTitle,
          description: `Parcours pratique de ${titre.toLowerCase()} avec des explications progressives, des exercices guidés et un projet de synthèse adapté aux apprenants de LineCourse.`,
          status: courseStatus(index), user_id: owner.id,
          image_url: imageUrls[track] || imageUrls.web,
          created_at: new Date(now.getTime() - (courses.length - index) * 86400000), updated_at: now, deleted_at: null,
        }
        courseRows.push(record)
        courseRecords.push({ ...record, track, index })
      })
      if (courseRows.length) await queryInterface.bulkInsert('courses', courseRows, { transaction })

      const modules = await queryInterface.sequelize.query(
        `SELECT id, titre, course_id FROM modules WHERE course_id IN (${courseRecords.map(() => '?').join(', ')})`,
        { replacements: courseRecords.map((course) => course.id), type: queryInterface.sequelize.QueryTypes.SELECT, transaction },
      )
      const moduleByKey = new Map(modules.map((module) => [`${module.course_id}:${module.titre}`, module]))
      const moduleRows = []
      const moduleRecords = []
      for (const course of courseRecords) {
        for (const [moduleIndex, [moduleTitle, lessonTitles]] of tracks[course.track].modules.entries()) {
          const existing = moduleByKey.get(`${course.id}:${moduleTitle}`)
          const record = existing || {
            id: stableUuid(`module:${course.id}:${moduleIndex}`), titre: moduleTitle,
            description: `Étape pédagogique du parcours « ${course.titre.replace('LineCourse Démo — ', '')} », avec des notions et exercices progressifs.`,
            course_id: course.id, created_at: now, updated_at: now,
          }
          if (!existing) moduleRows.push(record)
          moduleRecords.push({ ...record, course, moduleIndex, lessonTitles })
        }
      }
      if (moduleRows.length) await queryInterface.bulkInsert('modules', moduleRows, { transaction })

      const lessons = await queryInterface.sequelize.query(
        `SELECT id, titre, module_id FROM lessons WHERE module_id IN (${moduleRecords.map(() => '?').join(', ')})`,
        { replacements: moduleRecords.map((module) => module.id), type: queryInterface.sequelize.QueryTypes.SELECT, transaction },
      )
      const lessonByKey = new Map(lessons.map((lesson) => [`${lesson.module_id}:${lesson.titre}`, lesson]))
      const lessonRows = []
      const lessonRecords = []
      for (const module of moduleRecords) {
        for (const [lessonIndex, title] of module.lessonTitles.entries()) {
          const existing = lessonByKey.get(`${module.id}:${title}`)
          const record = existing || {
            id: stableUuid(`lesson:${module.id}:${lessonIndex}`), titre: title,
            contenu: `<h2>${title}</h2><p>Cette leçon du parcours « ${module.course.titre.replace('LineCourse Démo — ', '')} » explique les notions essentielles avec une approche progressive.</p><p>L’apprenant termine par une mise en pratique et vérifie sa compréhension avant de poursuivre.</p>`,
            module_id: module.id, created_at: now, updated_at: now,
          }
          if (!existing) lessonRows.push(record)
          lessonRecords.push({ ...record, courseId: module.course.id, courseIndex: module.course.index })
        }
      }
      if (lessonRows.length) await queryInterface.bulkInsert('lessons', lessonRows, { transaction })

      const publishedCourses = courseRecords.filter((course) => course.status === 'published')
      const existingEnrollments = await queryInterface.sequelize.query(
        `SELECT id, user_id, course_id FROM enrollments WHERE user_id IN (${learnerByIndex.map(() => '?').join(', ')}) AND course_id IN (${courseRecords.map(() => '?').join(', ')})`,
        { replacements: [...learnerByIndex.map((user) => user.id), ...courseRecords.map((course) => course.id)], type: queryInterface.sequelize.QueryTypes.SELECT, transaction },
      )
      const enrollmentByKey = new Map(existingEnrollments.map((enrollment) => [`${enrollment.user_id}:${enrollment.course_id}`, enrollment]))
      const enrollmentRows = []
      const enrollmentRecords = []
      for (let learnerIndex = 0; learnerIndex < learnerByIndex.length - 1; learnerIndex += 1) {
        for (let offset = 0; offset < 4; offset += 1) {
          const course = publishedCourses[(learnerIndex * 3 + offset) % Math.min(20, publishedCourses.length)]
          const learner = learnerByIndex[learnerIndex]
          const key = `${learner.id}:${course.id}`
          const existing = enrollmentByKey.get(key)
          const record = existing || { id: stableUuid(`enrollment:${learner.id}:${course.id}`), user_id: learner.id, course_id: course.id, created_at: now, updated_at: now }
          if (!existing) enrollmentRows.push(record)
          enrollmentRecords.push({ ...record, learnerIndex, course })
          enrollmentByKey.set(key, record)
        }
      }
      if (enrollmentRows.length) await queryInterface.bulkInsert('enrollments', enrollmentRows, { transaction })

      const existingProgress = await queryInterface.sequelize.query(
        `SELECT enrollment_id, lesson_id FROM lesson_progress WHERE enrollment_id IN (${enrollmentRecords.map(() => '?').join(', ')})`,
        { replacements: enrollmentRecords.map((enrollment) => enrollment.id), type: queryInterface.sequelize.QueryTypes.SELECT, transaction },
      )
      const progressKeys = new Set(existingProgress.map((progress) => `${progress.enrollment_id}:${progress.lesson_id}`))
      const progressRows = []
      const lessonsByCourse = new Map()
      for (const lesson of lessonRecords) {
        if (!lessonsByCourse.has(lesson.courseId)) lessonsByCourse.set(lesson.courseId, [])
        lessonsByCourse.get(lesson.courseId).push(lesson)
      }
      for (const enrollment of enrollmentRecords) {
        const courseLessons = lessonsByCourse.get(enrollment.course.id) || []
        const enrollmentIndex = enrollmentRecords.indexOf(enrollment)
        const count = enrollmentIndex < 60
          ? 0
          : enrollmentIndex < 72
            ? 2
            : enrollmentIndex < 121
              ? 8
              : courseLessons.length
        for (let index = 0; index < count; index += 1) {
          const lesson = courseLessons[index]
          const key = `${enrollment.id}:${lesson.id}`
          if (progressKeys.has(key)) continue
          progressRows.push({ id: stableUuid(`progress:${enrollment.id}:${lesson.id}`), enrollment_id: enrollment.id, lesson_id: lesson.id, progress: enrollmentIndex >= 121 ? 100 : index === 0 ? 100 : 45, created_at: now, updated_at: now })
        }
      }
      if (progressRows.length) await queryInterface.bulkInsert('lesson_progress', progressRows, { transaction })

      const existingSessions = await queryInterface.sequelize.query(
        `SELECT id, room_name, course_id, teacher_id, status, started_at, ended_at FROM live_sessions WHERE room_name LIKE 'linecourse-demo-%'`,
        { type: queryInterface.sequelize.QueryTypes.SELECT, transaction },
      )
      const sessionByRoom = new Map(existingSessions.map((session) => [session.room_name, session]))
      const sessionRows = []
      const sessionRecords = []
      for (let index = 0; index < 12; index += 1) {
        const course = publishedCourses[index]
        const teacher = teacherByIndex[course.index % teacherByIndex.length]
        const roomName = `linecourse-demo-${String(index + 1).padStart(2, '0')}`
        const ended = index < 8
        const start = new Date(now.getTime() + (ended ? -(index + 2) : index + 1) * 86400000)
        const end = new Date(start.getTime() + 90 * 60000)
        const existing = sessionByRoom.get(roomName)
        const expectedStatus = ended ? 'ended' : 'scheduled'
        if (existing && existing.course_id !== course.id) {
          throw new Error(
            `La session Live ${roomName} référence la formation ${existing.course_id}, alors que la formation attendue est ${course.id}. La session existante ne sera pas modifiée.`,
          )
        }
        if (existing && existing.teacher_id !== teacher.id) {
          throw new Error(
            `La session Live ${roomName} appartient à l’enseignant ${existing.teacher_id}, alors que l’enseignant attendu est ${teacher.id}. La session existante ne sera pas modifiée.`,
          )
        }
        if (existing && existing.status !== expectedStatus) {
          throw new Error(
            `La session Live ${roomName} possède le statut « ${existing.status} », alors que le statut attendu est « ${expectedStatus} ». La session existante ne sera pas modifiée.`,
          )
        }
        const record = existing || {
          id: stableUuid(`session:${roomName}`), course_id: course.id, teacher_id: teacher.id, room_name: roomName,
          titre: ended ? `Replay — ${course.titre.replace('LineCourse Démo — ', '')}` : `Classe virtuelle — ${course.titre.replace('LineCourse Démo — ', '')}`,
          description: ended ? 'Session historique de démonstration, conservée pour tester les présences et les invités.' : 'Session planifiée de démonstration. Aucune salle LiveKit active n’est créée par ce seeder.',
          scheduled_start_at: start, scheduled_end_at: end, max_participants: 40, guest_access: 'none', guest_token_hash: null,
          status: ended ? 'ended' : 'scheduled', started_at: ended ? start : null, ended_at: ended ? end : null, created_at: now, updated_at: now,
        }
        if (!existing) sessionRows.push(record)
        sessionRecords.push({ ...record, ended, course })
      }
      if (sessionRows.length) await queryInterface.bulkInsert('live_sessions', sessionRows, { transaction })

      const verifiedEndedSessionIds = new Set()
      for (const session of sessionRecords) {
        if (!session.ended) continue
        if (!isValidDate(session.started_at) || !isValidDate(session.ended_at)) {
          throw new Error(
            `La session Live terminée ${session.room_name} ne possède pas de dates started_at et ended_at valides. La transaction est arrêtée avant la génération des présences.`,
          )
        }
        const startedAt = new Date(session.started_at)
        const endedAt = new Date(session.ended_at)
        if (endedAt <= startedAt) {
          throw new Error(
            `La session Live terminée ${session.room_name} possède des dates incohérentes : ended_at doit être postérieure à started_at. La transaction est arrêtée avant la génération des présences.`,
          )
        }
        session.started_at = startedAt
        session.ended_at = endedAt
        verifiedEndedSessionIds.add(session.id)
      }

      const existingGuests = await queryInterface.sequelize.query(
        `SELECT id, live_session_id, email FROM live_guests WHERE email LIKE '%@linecourse.test' AND live_session_id IN (${sessionRecords.map(() => '?').join(', ')})`,
        { replacements: sessionRecords.map((session) => session.id), type: queryInterface.sequelize.QueryTypes.SELECT, transaction },
      )
      const guestKeys = new Set(existingGuests.map((guest) => `${guest.live_session_id}:${guest.email}`))
      const guestRows = []
      const guestRecords = []
      for (const [index, session] of sessionRecords.entries()) {
        if (!session.ended) continue
        for (let guestIndex = 0; guestIndex < 3; guestIndex += 1) {
          const email = `visiteur${index + 1}-${guestIndex + 1}@linecourse.test`
          const key = `${session.id}:${email}`
          if (guestKeys.has(key)) continue
          const status = guestIndex === 0 ? 'accepted' : guestIndex === 1 ? 'rejected' : 'pending'
          const record = { id: stableUuid(`guest:${key}`), live_session_id: session.id, name: `Visiteur Démo ${index + 1}-${guestIndex + 1}`, email, status, request_token_hash: null, created_at: now, updated_at: now }
          guestRows.push(record)
          guestRecords.push(record)
        }
      }
      if (guestRows.length) await queryInterface.bulkInsert('live_guests', guestRows, { transaction })

      const existingPresences = await queryInterface.sequelize.query(
        `SELECT participant_sid FROM live_presences WHERE participant_sid LIKE 'linecourse-demo-presence-%'`,
        { type: queryInterface.sequelize.QueryTypes.SELECT, transaction },
      )
      const presenceKeys = new Set(existingPresences.map((presence) => presence.participant_sid))
      const presenceRows = []
      for (const [sessionIndex, session] of sessionRecords.entries()) {
        if (!verifiedEndedSessionIds.has(session.id)) continue
        const teacher = teacherByIndex[session.course.index % teacherByIndex.length]
        const participants = [{ type: 'teacher', id: teacher.id, name: teacher.name, identity: `teacher-${teacher.id}` }]
        const courseLearners = enrollmentRecords.filter((enrollment) => enrollment.course.id === session.course.id).slice(0, 3)
        participants.push(...courseLearners.map((enrollment) => ({ type: 'learner', id: enrollment.user_id, name: learnerByIndex[enrollment.learnerIndex].name, identity: `learner-${enrollment.user_id}` })))
        for (const [participantIndex, participant] of participants.entries()) {
          const participantSid = `linecourse-demo-presence-${sessionIndex + 1}-${participantIndex + 1}`
          if (presenceKeys.has(participantSid)) continue
          const joinedAt = new Date(session.started_at.getTime() + participantIndex * 7 * 60000)
          presenceRows.push({ id: stableUuid(`presence:${participantSid}`), live_session_id: session.id, user_id: participant.id, live_guest_id: null, participant_sid: participantSid, identity: participant.identity, participant_name: participant.name, participant_type: participant.type, joined_at: joinedAt, left_at: new Date(Math.min(session.ended_at.getTime(), joinedAt.getTime() + 55 * 60000)), created_at: now, updated_at: now })
        }
      }
      if (presenceRows.length) await queryInterface.bulkInsert('live_presences', presenceRows, { transaction })

      await transaction.commit()
    } catch (error) {
      await transaction.rollback()
      throw error
    }
  },

  async down() {
    // Intentionally empty: this demo seeder must never remove existing development data.
  },
}
