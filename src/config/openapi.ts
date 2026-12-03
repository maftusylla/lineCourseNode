const json = (schema: unknown) => ({
  content: { 'application/json': { schema } },
})

const body = (schema: string) => ({
  required: true,
  ...json({ $ref: `#/components/schemas/${schema}` }),
})

const error = (description: string) => ({
  description,
  ...json({ $ref: '#/components/schemas/ApiError' }),
})

const secured = { security: [{ bearerAuth: [] }] }

export const openApiDocument = {
  openapi: '3.1.0',
  info: {
    title: 'Cours-Alygne — Auth API',
    version: '1.0.0',
    description:
      'API LineCourse : comptes, JWT, sessions, formations, inscriptions, progression, récupération du mot de passe, RBAC et sessions LiveKit.',
  },
  servers: [{ url: 'http://localhost:3000/api', description: 'Développement local' }],
  tags: [
    { name: 'System' },
    { name: 'Authentication' },
    { name: 'Profile' },
    { name: 'Sessions' },
    { name: 'Users administration' },
    { name: 'Authorization demos' },
    { name: 'Courses' },
    { name: 'Learning content' },
    { name: 'Live sessions' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
    schemas: {
      ApiError: {
        type: 'object',
        required: ['success', 'error', 'request_id'],
        properties: {
          success: { type: 'boolean', const: false },
          error: {
            type: 'object',
            required: ['code', 'message'],
            properties: {
              code: { type: 'string', example: 'VALIDATION_ERROR' },
              message: { type: 'string' },
              details: {},
            },
          },
          request_id: { type: 'string', format: 'uuid' },
        },
      },
      User: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          name: { type: 'string' },
          email: { type: 'string', format: 'email' },
          role: { type: 'string', enum: ['admin', 'teacher', 'learner'] },
          is_active: { type: 'boolean' },
          email_verified: { type: 'boolean' },
          email_verified_at: { type: ['string', 'null'], format: 'date-time' },
          last_login_at: { type: ['string', 'null'], format: 'date-time' },
          created_at: { type: 'string', format: 'date-time' },
          updated_at: { type: 'string', format: 'date-time' },
        },
      },
      TokenPair: {
        type: 'object',
        properties: {
          access_token: { type: 'string' },
          refresh_token: { type: 'string' },
          token_type: { type: 'string', const: 'Bearer' },
          expires_in: { type: 'integer', example: 900 },
          session_id: { type: 'string', format: 'uuid' },
        },
      },
      Session: {
        type: 'object',
        properties: {
          session_id: { type: 'string', format: 'uuid' },
          ip_address: { type: ['string', 'null'] },
          user_agent: { type: ['string', 'null'] },
          last_used_at: { type: 'string', format: 'date-time' },
          expires_at: { type: 'string', format: 'date-time' },
          is_current: { type: 'boolean' },
        },
      },
      RegisterInput: {
        type: 'object',
        required: ['name', 'email', 'password', 'password_confirmation'],
        properties: {
          name: { type: 'string', example: 'Awa Ndiaye' },
          email: { type: 'string', format: 'email', example: 'awa@example.com' },
          password: { type: 'string', format: 'password', example: 'Secret123!' },
          password_confirmation: {
            type: 'string',
            format: 'password',
            example: 'Secret123!',
          },
        },
      },
      LoginInput: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string', format: 'password' },
        },
      },
      ForgotPasswordInput: {
        type: 'object',
        required: ['email'],
        properties: { email: { type: 'string', format: 'email' } },
      },
      ResetPasswordInput: {
        type: 'object',
        required: ['token', 'password', 'password_confirmation'],
        properties: {
          token: { type: 'string' },
          password: { type: 'string', format: 'password' },
          password_confirmation: { type: 'string', format: 'password' },
        },
      },
      VerifyEmailInput: {
        type: 'object',
        required: ['token'],
        properties: { token: { type: 'string' } },
      },
      UpdateProfileInput: {
        type: 'object',
        required: ['name'],
        properties: { name: { type: 'string' } },
      },
      ChangePasswordInput: {
        type: 'object',
        required: ['current_password', 'password', 'password_confirmation'],
        properties: {
          current_password: { type: 'string', format: 'password' },
          password: { type: 'string', format: 'password' },
          password_confirmation: { type: 'string', format: 'password' },
        },
      },
      ChangeEmailInput: {
        type: 'object',
        required: ['email', 'current_password'],
        properties: {
          email: { type: 'string', format: 'email' },
          current_password: { type: 'string', format: 'password' },
        },
      },
      DeactivateAccountInput: {
        type: 'object',
        required: ['current_password', 'confirmation'],
        properties: {
          current_password: { type: 'string', format: 'password' },
          confirmation: { type: 'string', const: 'DESACTIVER' },
        },
      },
      UpdateUserRoleInput: {
        type: 'object',
        required: ['role'],
        properties: {
          role: { type: 'string', enum: ['admin', 'teacher', 'learner'] },
        },
      },
      UpdateUserActiveInput: {
        type: 'object',
        required: ['is_active'],
        properties: {
          is_active: { type: 'boolean' },
        },
      },
      CreateUserInput: {
        allOf: [
          { $ref: '#/components/schemas/RegisterInput' },
          {
            type: 'object',
            required: ['role'],
            properties: {
              role: { type: 'string', enum: ['admin', 'teacher', 'learner'] },
              is_active: { type: 'boolean', default: true },
              email_verified: { type: 'boolean', default: false },
            },
          },
        ],
      },
      Course: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          titre: { type: 'string' },
          description: { type: 'string' },
          imageUrl: { type: ['string', 'null'], format: 'uri' },
          status: { type: 'string', enum: ['draft', 'published', 'archived'] },
          userId: { type: 'string', format: 'uuid' },
          modules: { type: 'array', items: { $ref: '#/components/schemas/Module' } },
        },
      },
      Module: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          titre: { type: 'string' },
          description: { type: 'string' },
          courseId: { type: 'string', format: 'uuid' },
          lessons: { type: 'array', items: { $ref: '#/components/schemas/Lesson' } },
        },
      },
      Lesson: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          titre: { type: 'string' },
          contenu: { type: 'string' },
          moduleId: { type: 'string', format: 'uuid' },
        },
      },
      CreateCourseInput: {
        type: 'object',
        required: ['titre', 'description'],
        properties: {
          titre: { type: 'string', minLength: 1, maxLength: 120 },
          description: { type: 'string', minLength: 1, maxLength: 1000 },
          imageUrl: { type: ['string', 'null'], format: 'uri' },
        },
      },
      LiveSession: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          courseId: { type: ['string', 'null'], format: 'uuid' },
          teacherId: { type: 'string', format: 'uuid' },
          roomName: { type: 'string' },
          titre: { type: 'string' },
          description: { type: ['string', 'null'] },
          scheduledStartAt: { type: ['string', 'null'], format: 'date-time' },
          scheduledEndAt: { type: ['string', 'null'], format: 'date-time' },
          maxParticipants: { type: 'integer' },
          guestAccess: { type: 'string', enum: ['none', 'open', 'waiting'] },
          status: { type: 'string', enum: ['scheduled', 'live', 'ended', 'cancelled'] },
          startedAt: { type: ['string', 'null'], format: 'date-time' },
          endedAt: { type: ['string', 'null'], format: 'date-time' },
        },
      },
      CreateLiveInput: {
        type: 'object',
        required: ['titre'],
        properties: {
          courseId: { type: 'string', format: 'uuid' },
          titre: { type: 'string', minLength: 3, maxLength: 150 },
          description: { type: ['string', 'null'], maxLength: 5000 },
          scheduledStartAt: { type: ['string', 'null'], format: 'date-time' },
          scheduledEndAt: { type: ['string', 'null'], format: 'date-time' },
          maxParticipants: { type: 'integer', minimum: 2, maximum: 100, default: 50 },
          guestAccess: { type: 'string', enum: ['none', 'open', 'waiting'], default: 'none' },
        },
      },
      UpdateLiveInput: {
        type: 'object',
        properties: {
          titre: { type: 'string', minLength: 3, maxLength: 150 },
          description: { type: ['string', 'null'], maxLength: 5000 },
          scheduledStartAt: { type: ['string', 'null'], format: 'date-time' },
          scheduledEndAt: { type: ['string', 'null'], format: 'date-time' },
          maxParticipants: { type: 'integer', minimum: 2, maximum: 100 },
          guestAccess: { type: 'string', enum: ['none', 'open', 'waiting'] },
        },
      },
      ParticipantIdentityInput: {
        type: 'object',
        required: ['identity'],
        properties: { identity: { type: 'string', minLength: 1, maxLength: 150 } },
      },
    },
  },
  paths: {
    '/health': {
      get: {
        tags: ['System'],
        operationId: 'health',
        summary: 'Vérifie le processus HTTP',
        responses: { '200': { description: 'API disponible' } },
      },
    },
    '/health/database': {
      get: {
        tags: ['System'],
        operationId: 'databaseHealth',
        summary: 'Vérifie la connexion MySQL',
        responses: { '200': { description: 'MySQL disponible' }, '500': error('MySQL indisponible') },
      },
    },
    '/live': {
      post: {
        ...secured,
        tags: ['Live sessions'],
        operationId: 'createLiveSession',
        summary: 'Programme un live pour une formation du professeur',
        requestBody: body('CreateLiveInput'),
        responses: { '201': { description: 'Session créée' }, '403': error('Formation non détenue') },
      },
    },
    '/live/teacher': {
      get: {
        ...secured,
        tags: ['Live sessions'],
        operationId: 'listTeacherLiveSessions',
        summary: 'Liste les sessions du professeur connecté',
        responses: { '200': { description: 'Sessions LiveKit' } },
      },
    },
    '/live/courses/{courseId}': {
      get: {
        ...secured,
        tags: ['Live sessions'],
        operationId: 'listCourseLiveSessions',
        summary: 'Liste les sessions d’une formation du professeur',
        parameters: [{ name: 'courseId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Historique des sessions' }, '403': error('Formation non détenue') },
      },
    },
    '/live/courses/{courseId}/learner': {
      get: {
        ...secured,
        tags: ['Live sessions'],
        operationId: 'listLearnerCourseLiveSessions',
        summary: 'Liste les sessions d’une formation suivie par l’apprenant',
        parameters: [{ name: 'courseId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Sessions de la formation inscrite' }, '403': error('Inscription à la formation requise') },
      },
    },
    '/live/{sessionId}': {
      get: {
        ...secured,
        tags: ['Live sessions'],
        operationId: 'getLiveSession',
        summary: 'Consulte une session du professeur',
        parameters: [{ name: 'sessionId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Session' }, '403': error('Propriétaire requis') },
      },
      patch: {
        ...secured,
        tags: ['Live sessions'],
        operationId: 'updateLiveSession',
        summary: 'Modifie une session programmée',
        parameters: [{ name: 'sessionId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: body('UpdateLiveInput'),
        responses: { '200': { description: 'Session modifiée' }, '409': error('Session non modifiable') },
      },
    },
    '/live/{sessionId}/start': {
      post: {
        ...secured,
        tags: ['Live sessions'],
        operationId: 'startLiveSession',
        summary: 'Démarre la room LiveKit et délivre le token professeur',
        parameters: [{ name: 'sessionId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Session démarrée et token serveur' }, '503': error('LiveKit non configuré') },
      },
    },
    '/live/{sessionId}/cancel': {
      post: {
        ...secured,
        tags: ['Live sessions'],
        operationId: 'cancelLiveSession',
        summary: 'Annule une session programmée',
        parameters: [{ name: 'sessionId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Session annulée' }, '409': error('Transition impossible') },
      },
    },
    '/live/{sessionId}/join': {
      post: {
        ...secured,
        tags: ['Live sessions'],
        operationId: 'joinLiveSession',
        summary: 'Délivre un token au professeur ou à un apprenant inscrit',
        parameters: [{ name: 'sessionId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Token LiveKit' }, '403': error('Accès non autorisé'), '409': error('Session inactive') },
      },
    },
    '/live/{sessionId}/end': {
      post: {
        ...secured,
        tags: ['Live sessions'],
        operationId: 'endLiveSession',
        summary: 'Termine une session live et ferme sa room',
        parameters: [{ name: 'sessionId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Session terminée' }, '409': error('Session inactive') },
      },
    },
    '/live/{sessionId}/guest-link/regenerate': {
      post: {
        ...secured,
        tags: ['Live sessions'],
        operationId: 'regenerateLiveGuestLink',
        summary: 'Révoque l’ancien lien et en génère un nouveau',
        parameters: [{ name: 'sessionId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Nouveau lien à transmettre au frontend' } },
      },
    },
    '/live/{sessionId}/guest-link/revoke': {
      post: {
        ...secured,
        tags: ['Live sessions'],
        operationId: 'revokeLiveGuestLink',
        summary: 'Révoque l’accès invité',
        parameters: [{ name: 'sessionId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Lien révoqué' } },
      },
    },
    '/live/{sessionId}/participants': {
      get: {
        ...secured,
        tags: ['Live sessions'],
        operationId: 'listLiveParticipants',
        summary: 'Liste les participants actuellement connectés',
        parameters: [{ name: 'sessionId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Participants LiveKit' } },
      },
      delete: {
        ...secured,
        tags: ['Live sessions'],
        operationId: 'removeLiveParticipant',
        summary: 'Déconnecte un participant de la room',
        parameters: [{ name: 'sessionId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: body('ParticipantIdentityInput'),
        responses: { '200': { description: 'Participant déconnecté' }, '409': error('Session inactive') },
      },
    },
    '/live/{sessionId}/guests': {
      get: {
        ...secured,
        tags: ['Live sessions'],
        operationId: 'listLiveGuestRequests',
        summary: 'Liste les invités et demandes d’accès',
        parameters: [{ name: 'sessionId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Invités de la session' } },
      },
    },
    '/live/{sessionId}/attendance': {
      get: {
        ...secured,
        tags: ['Live sessions'],
        operationId: 'getLiveAttendance',
        summary: 'Consulte l’historique de présence',
        parameters: [{ name: 'sessionId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Présences' } },
      },
    },
    '/live/guests/{guestId}/accept': {
      post: {
        ...secured,
        tags: ['Live sessions'],
        operationId: 'acceptLiveGuest',
        summary: 'Accepte une demande en salle d’attente',
        parameters: [{ name: 'guestId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Invité accepté' }, '409': error('Demande déjà traitée ou live terminé') },
      },
    },
    '/live/guests/{guestId}/reject': {
      post: {
        ...secured,
        tags: ['Live sessions'],
        operationId: 'rejectLiveGuest',
        summary: 'Refuse une demande en salle d’attente',
        parameters: [{ name: 'guestId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Invité refusé' }, '409': error('Demande déjà traitée ou live terminé') },
      },
    },
    '/live/guest/{token}/join': {
      post: {
        tags: ['Live sessions'],
        operationId: 'joinLiveAsGuest',
        summary: 'Rejoint directement un live avec un lien public',
        parameters: [{ name: 'token', in: 'path', required: true, schema: { type: 'string', minLength: 64, maxLength: 64 } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object', required: ['name', 'email'], properties: { name: { type: 'string' }, email: { type: 'string', format: 'email' } } } } },
        },
        responses: { '200': { description: 'Token LiveKit invité' }, '403': error('Lien non direct') },
      },
    },
    '/live/guest/{token}/request': {
      post: {
        tags: ['Live sessions'],
        operationId: 'requestLiveGuestAccess',
        summary: 'Demande l’accès via une salle d’attente',
        parameters: [{ name: 'token', in: 'path', required: true, schema: { type: 'string', minLength: 64, maxLength: 64 } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object', required: ['name', 'email'], properties: { name: { type: 'string' }, email: { type: 'string', format: 'email' } } } } },
        },
        responses: { '201': { description: 'Demande en attente, sans token LiveKit' }, '403': error('Salle d’attente non activée') },
      },
    },
    '/courses/public': {
      get: {
        tags: ['Courses'],
        operationId: 'publicCourses',
        summary: 'Liste le catalogue publié et exploitable',
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1, default: 1 } },
          { name: 'per_page', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100, default: 10 } },
          { name: 'search', in: 'query', schema: { type: 'string', minLength: 1, maxLength: 120 } },
          { name: 'sort', in: 'query', schema: { type: 'string', enum: ['newest', 'oldest', 'title_asc', 'title_desc'], default: 'newest' } },
        ],
        responses: { '200': { description: 'Catalogue paginé avec métadonnées' } },
      },
    },
    '/courses/public/{id}': {
      get: {
        tags: ['Courses'],
        operationId: 'publicCourse',
        summary: 'Consulte une formation publiée et exploitable',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Formation avec modules et leçons' }, '404': error('Formation introuvable') },
      },
    },
    '/courses': {
      get: {
        ...secured,
        tags: ['Courses'],
        operationId: 'courses',
        summary: 'Liste les formations accessibles selon le rôle',
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1, default: 1 } },
          { name: 'per_page', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100, default: 10 } },
          { name: 'search', in: 'query', schema: { type: 'string', minLength: 1, maxLength: 120 } },
          { name: 'sort', in: 'query', schema: { type: 'string', enum: ['newest', 'oldest', 'title_asc', 'title_desc'] } },
        ],
        responses: { '200': { description: 'Liste paginée' }, '401': error('Non authentifié') },
      },
      post: {
        ...secured,
        tags: ['Courses'],
        operationId: 'createCourse',
        summary: 'Crée une formation brouillon',
        requestBody: body('CreateCourseInput'),
        responses: { '201': { description: 'Formation créée' }, '403': error('Rôle insuffisant') },
      },
    },
    '/auth/register': {
      post: {
        tags: ['Authentication'],
        operationId: 'register',
        summary: 'Crée un compte apprenant sans vérification email obligatoire',
        requestBody: body('RegisterInput'),
        responses: {
          '201': { description: 'Compte créé ; l’utilisateur peut se connecter immédiatement' },
          '400': error('Données invalides'),
          '409': error('Email déjà utilisé'),
          '429': error('Trop de tentatives'),
        },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Authentication'],
        operationId: 'login',
        summary: 'Ouvre une session',
        requestBody: body('LoginInput'),
        responses: {
          '200': { description: 'Utilisateur et paire de jetons' },
          '401': error('Identifiants invalides'),
          '429': error('Compte ou IP limité'),
        },
      },
    },
    '/auth/refresh': {
      post: {
        tags: ['Authentication'],
        operationId: 'refresh',
        summary: 'Effectue la rotation du refresh token HttpOnly envoyé par cookie',
        responses: {
          '200': { description: 'Nouvelle paire de jetons' },
          '401': error('Jeton invalide, expiré ou réutilisé'),
        },
      },
    },
    '/auth/logout': {
      post: {
        tags: ['Authentication'],
        operationId: 'logout',
        summary: 'Révoque la session du refresh token HttpOnly envoyé par cookie',
        responses: { '200': { description: 'Déconnexion idempotente' } },
      },
    },
    '/auth/forgot-password': {
      post: {
        tags: ['Authentication'],
        operationId: 'forgotPassword',
        summary: 'Demande un lien sans révéler si le compte existe',
        requestBody: body('ForgotPasswordInput'),
        responses: { '202': { description: 'Demande acceptée' }, '429': error('Limite atteinte') },
      },
    },
    '/auth/reset-password': {
      post: {
        tags: ['Authentication'],
        operationId: 'resetPassword',
        summary: 'Consomme un token et remplace le mot de passe',
        requestBody: body('ResetPasswordInput'),
        responses: { '200': { description: 'Mot de passe modifié' }, '410': error('Token expiré ou utilisé') },
      },
    },
    '/auth/email/verify': {
      post: {
        tags: ['Authentication'],
        operationId: 'verifyEmail',
        summary: 'Vérifie une adresse avec un token à usage unique',
        requestBody: body('VerifyEmailInput'),
        responses: { '200': { description: 'Adresse vérifiée' }, '410': error('Token expiré ou utilisé') },
      },
    },
    '/auth/me': {
      get: {
        ...secured,
        tags: ['Profile'],
        operationId: 'me',
        summary: 'Retourne le profil courant',
        responses: { '200': { description: 'Profil' }, '401': error('Non authentifié') },
      },
    },
    '/auth/profile': {
      patch: {
        ...secured,
        tags: ['Profile'],
        operationId: 'updateProfile',
        summary: 'Modifie le nom du profil',
        requestBody: body('UpdateProfileInput'),
        responses: { '200': { description: 'Profil modifié' }, '401': error('Non authentifié') },
      },
    },
    '/auth/password': {
      patch: {
        ...secured,
        tags: ['Profile'],
        operationId: 'changePassword',
        summary: 'Change le mot de passe et révoque toutes les sessions',
        requestBody: body('ChangePasswordInput'),
        responses: { '200': { description: 'Mot de passe modifié' }, '401': error('Mot de passe actuel incorrect') },
      },
    },
    '/auth/email/change': {
      post: {
        ...secured,
        tags: ['Profile'],
        operationId: 'changeEmail',
        summary: 'Change l’email, révoque les sessions et demande une vérification',
        requestBody: body('ChangeEmailInput'),
        responses: { '200': { description: 'Adresse modifiée' }, '409': error('Adresse déjà utilisée') },
      },
    },
    '/auth/email/verification-notification': {
      post: {
        ...secured,
        tags: ['Profile'],
        operationId: 'resendVerification',
        summary: 'Renvoie le lien de vérification',
        responses: { '202': { description: 'Demande acceptée' }, '429': error('Limite atteinte') },
      },
    },
    '/auth/logout-all': {
      post: {
        ...secured,
        tags: ['Sessions'],
        operationId: 'logoutAll',
        summary: 'Révoque toutes les sessions',
        responses: { '200': { description: 'Toutes les sessions sont révoquées' } },
      },
    },
    '/auth/sessions': {
      get: {
        ...secured,
        tags: ['Sessions'],
        operationId: 'listSessions',
        summary: 'Liste les appareils connectés',
        responses: { '200': { description: 'Sessions actives' } },
      },
    },
    '/auth/sessions/{sessionId}': {
      delete: {
        ...secured,
        tags: ['Sessions'],
        operationId: 'revokeSession',
        summary: 'Révoque une session appartenant au compte',
        parameters: [{ name: 'sessionId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Session révoquée' }, '404': error('Session introuvable') },
      },
    },
    '/auth/account': {
      delete: {
        ...secured,
        tags: ['Profile'],
        operationId: 'deactivateAccount',
        summary: 'Désactive le compte après confirmation',
        requestBody: body('DeactivateAccountInput'),
        responses: {
          '200': { description: 'Compte désactivé' },
          '400': error('Confirmation invalide'),
          '401': error('Mot de passe actuel incorrect'),
          '403': error('Action interdite'),
        },
      },
    },
    '/users': {
      get: {
        ...secured,
        tags: ['Users administration'],
        operationId: 'listUsers',
        summary: 'Liste, filtre et pagine les utilisateurs',
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1, default: 1 } },
          {
            name: 'per_page',
            in: 'query',
            schema: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
          },
          { name: 'search', in: 'query', schema: { type: 'string', maxLength: 100 } },
          {
            name: 'role',
            in: 'query',
            schema: { type: 'string', enum: ['admin', 'teacher', 'learner'] },
          },
          { name: 'is_active', in: 'query', schema: { type: 'boolean' } },
          { name: 'is_verified', in: 'query', schema: { type: 'boolean' } },
        ],
        responses: { '200': { description: 'Liste paginée' }, '403': error('Admin requis') },
      },
      post: {
        ...secured,
        tags: ['Users administration'],
        operationId: 'createUser',
        summary: 'Crée un utilisateur avec un rôle',
        requestBody: body('CreateUserInput'),
        responses: { '201': { description: 'Utilisateur créé' }, '409': error('Email utilisé') },
      },
    },
    '/users/{id}': {
      get: {
        ...secured,
        tags: ['Users administration'],
        operationId: 'showUser',
        summary: 'Affiche un utilisateur',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Utilisateur' }, '404': error('Introuvable') },
      },
    },
    '/users/{id}/role': {
      patch: {
        ...secured,
        tags: ['Users administration'],
        operationId: 'updateUserRole',
        summary: 'Modifie le rôle et révoque les sessions',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: body('UpdateUserRoleInput'),
        responses: { '200': { description: 'Rôle modifié' }, '403': error('Dernier admin protégé') },
      },
    },
    '/users/{id}/active': {
      patch: {
        ...secured,
        tags: ['Users administration'],
        operationId: 'updateUserStatus',
        summary: 'Active ou désactive un compte',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: body('UpdateUserActiveInput'),
        responses: { '200': { description: 'Statut modifié' }, '403': error('Action interdite') },
      },
    },
    '/users/{id}/revoke-sessions': {
      post: {
        ...secured,
        tags: ['Users administration'],
        operationId: 'adminRevokeSessions',
        summary: 'Révoque toutes les sessions d’un utilisateur',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Sessions révoquées' } },
      },
    },
    '/users/{id}/security-events': {
      get: {
        ...secured,
        tags: ['Users administration'],
        operationId: 'listSecurityEvents',
        summary: 'Liste les derniers événements d’authentification',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Événements' } },
      },
    },
    '/demo/authenticated': {
      get: {
        ...secured,
        tags: ['Authorization demos'],
        operationId: 'demoAuthenticated',
        summary: 'Démontre authenticate',
        responses: { '200': { description: 'Autorisé' }, '401': error('Non authentifié') },
      },
    },
    '/demo/admin': {
      get: {
        ...secured,
        tags: ['Authorization demos'],
        operationId: 'demoAdmin',
        summary: 'Démontre authorize(admin)',
        responses: { '200': { description: 'Autorisé' }, '403': error('Rôle insuffisant') },
      },
    },
    '/demo/teaching-team': {
      get: {
        ...secured,
        tags: ['Authorization demos'],
        operationId: 'demoTeachingTeam',
        summary: 'Démontre authorize(admin, teacher)',
        responses: { '200': { description: 'Autorisé' }, '403': error('Rôle insuffisant') },
      },
    },
  },
} as const
