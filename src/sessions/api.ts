// Provisional mock contract: there is no confirmed backend for these endpoints.
export const SESSION_STATUSES = ['Scheduled', 'Completed', 'Cancelled'] as const

export type SessionStatus = (typeof SESSION_STATUSES)[number]

export type Session = {
  id: string
  title: string
  status: SessionStatus
  /** ISO 8601, UTC */
  startsAt: string
}

export type CreateSessionInput = Pick<Session, 'title' | 'startsAt'>

const SESSIONS_URL = '/api/sessions'

async function request<T>(init?: RequestInit): Promise<T> {
  const response = await fetch(SESSIONS_URL, init)
  if (!response.ok) {
    throw new Error(`Sessions request failed with status ${response.status}`)
  }
  return (await response.json()) as T
}

export function listSessions(signal?: AbortSignal): Promise<Session[]> {
  return request<Session[]>({ signal })
}

export function createSession(input: CreateSessionInput): Promise<Session> {
  return request<Session>({
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
}
