import { http, HttpResponse } from 'msw'
import type { CreateSessionInput, Session } from '../sessions/api.ts'

const DAY_MS = 24 * 60 * 60 * 1000

function daysFromNow(days: number): string {
  return new Date(Date.now() + days * DAY_MS).toISOString()
}

// Dates are relative so that scheduled sessions never end up in the past.
export const seedSessions: Session[] = [
  {
    id: 'seed-1',
    title: 'Onboarding basics',
    status: 'Completed',
    startsAt: daysFromNow(-7),
  },
  {
    id: 'seed-2',
    title: 'Advanced TypeScript',
    status: 'Scheduled',
    startsAt: daysFromNow(3),
  },
  {
    id: 'seed-3',
    title: 'Testing workshop',
    status: 'Cancelled',
    startsAt: daysFromNow(5),
  },
  {
    id: 'seed-4',
    title: 'Accessibility clinic',
    status: 'Scheduled',
    startsAt: daysFromNow(10),
  },
]

export const handlers = [
  http.get('/api/sessions', () => HttpResponse.json(seedSessions)),
  // The created session is returned but not stored: nothing refetches after a create.
  http.post('/api/sessions', async ({ request }) => {
    const input = (await request.json()) as CreateSessionInput
    const session: Session = {
      id: crypto.randomUUID(),
      title: input.title,
      status: 'Scheduled',
      startsAt: input.startsAt,
    }
    return HttpResponse.json(session, { status: 201 })
  }),
]
