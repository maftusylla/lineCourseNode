
import { Course } from '../courses/courses.model.js'
import { Enrollment } from '../enrollment/enrollment.model.js'
import { User } from '../users/user.model.js'
import { LiveSession } from './live-session.model.js'
import { LiveGuest } from './live-guest.model.js'
import { LivePresence } from './live-presence.model.js'

export class LiveRepository {
  findCourseById(courseId: string) {
    return Course.findByPk(courseId)
  }

  findUserById(userId: string) {
    return User.findByPk(userId)
  }

  findEnrollment(userId: string, courseId: string) {
    return Enrollment.findOne({ where: { userId, courseId } })
  }

  createSession(data: {
    courseId: string | null
    teacherId: string
    roomName: string
    titre: string
    description?: string | null
    scheduledStartAt?: Date | null
    scheduledEndAt?: Date | null
    maxParticipants?: number
    guestAccess?: 'none' | 'open' | 'waiting'
    guestTokenHash?: string | null
  }) {
    return LiveSession.create(data)
  }

  findSessionById(id: string) {
    return LiveSession.findByPk(id, {
      attributes: { exclude: ['guestTokenHash'] },
      include: [
        { model: Course, as: 'course' },
        { model: User, as: 'teacher', attributes: ['id', 'name', 'email'] },
      ],
    })
  }

  findSessionByGuestTokenHash(guestTokenHash: string) {
    return LiveSession.findOne({
      where: { guestTokenHash },
    })
  }

  findActiveSessionByCourse(courseId: string) {
    return LiveSession.findOne({
      where: { courseId, status: 'live' },
    })
  }

  findSessionsByTeacher(teacherId: string) {
    return LiveSession.findAll({
      where: { teacherId },
      attributes: { exclude: ['guestTokenHash'] },
      include: [{ model: Course, as: 'course' }],
      order: [['createdAt', 'DESC']],
    })
  }

  findSessionsByCourse(courseId: string) {
    return LiveSession.findAll({
      where: { courseId },
      attributes: { exclude: ['guestTokenHash'] },
      include: [{ model: Course, as: 'course' }],
      order: [['createdAt', 'DESC']],
    })
  }

  findLearnerSessionsByCourse(courseId: string) {
    return LiveSession.findAll({
      where: { courseId },
      attributes: [
        'id',
        'titre',
        'description',
        'scheduledStartAt',
        'scheduledEndAt',
        'status',
        'startedAt',
        'endedAt',
      ],
      order: [['createdAt', 'DESC']],
    })
  }

  updateSession(
    session: LiveSession,
    data: Partial<{
      status: 'scheduled' | 'live' | 'ended' | 'cancelled'
      startedAt: Date | null
      endedAt: Date | null
      titre: string
      description: string | null
      scheduledStartAt: Date | null
      scheduledEndAt: Date | null
      maxParticipants: number
      guestAccess: 'none' | 'open' | 'waiting'
      guestTokenHash: string | null
    }>,
  ) {
    return session.update(data)
  }

  createGuest(data: {
    liveSessionId: string
    name: string
    email: string
    requestTokenHash?: string | null
    status?: 'pending' | 'accepted' | 'rejected' | 'joined' | 'left'
  }) {
    return LiveGuest.create(data)
  }

  findGuestById(id: string) {
    return LiveGuest.findByPk(id)
  }

  findGuestByRequestTokenHash(requestTokenHash: string) {
    return LiveGuest.findOne({ where: { requestTokenHash } })
  }

  findGuestsBySession(liveSessionId: string) {
    return LiveGuest.findAll({
      where: { liveSessionId },
      attributes: { exclude: ['requestTokenHash'] },
      order: [['createdAt', 'ASC']],
    })
  }

  updateGuest(
    guest: LiveGuest,
    data: Partial<{
      status: 'pending' | 'accepted' | 'rejected' | 'joined' | 'left'
    }>,
  ) {
    return guest.update(data)
  }

  createPresence(data: {
    liveSessionId: string
    userId?: string | null
    liveGuestId?: string | null
    participantSid: string
    identity: string
    participantName: string
    participantType: 'teacher' | 'learner' | 'guest'
    joinedAt: Date
    leftAt?: Date | null
  }) {
    return LivePresence.create(data)
  }

  findPresenceByParticipantSid(participantSid: string) {
    return LivePresence.findOne({ where: { participantSid } })
  }

  findPresencesBySession(liveSessionId: string) {
    return LivePresence.findAll({
      where: { liveSessionId },
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
        { model: LiveGuest, as: 'guest', attributes: ['id', 'name', 'email'] },
      ],
      order: [['joinedAt', 'ASC']],
    })
  }

  updatePresenceLeft(presence: LivePresence, leftAt: Date) {
    return presence.update({ leftAt })
  }

  closeOpenPresences(liveSessionId: string, leftAt: Date) {
    return LivePresence.update(
      { leftAt },
      { where: { liveSessionId, leftAt: null } },
    )
  }
}
