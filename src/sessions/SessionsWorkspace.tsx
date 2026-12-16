import { useEffect, useState } from 'react'
import {
  listSessions,
  SESSION_STATUSES,
  type Session,
  type SessionStatus,
} from './api.ts'
import { CreateSessionForm } from './CreateSessionForm.tsx'

type ListState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'success'; sessions: Session[] }

type Filter = 'All' | SessionStatus

const FILTERS: readonly Filter[] = ['All', ...SESSION_STATUSES]

const dateFormat = new Intl.DateTimeFormat('en', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

export function SessionsWorkspace() {
  const [list, setList] = useState<ListState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const [filter, setFilter] = useState<Filter>('All')
  const [isFormOpen, setIsFormOpen] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    listSessions(controller.signal).then(
      (sessions) => {
        if (!controller.signal.aborted) setList({ status: 'success', sessions })
      },
      () => {
        if (!controller.signal.aborted) setList({ status: 'error' })
      },
    )
    return () => controller.abort()
  }, [attempt])

  function retry() {
    setList({ status: 'loading' })
    setAttempt((current) => current + 1)
  }

  function handleCreated(session: Session) {
    setList((current) =>
      current.status === 'success'
        ? { ...current, sessions: [...current.sessions, session] }
        : current,
    )
    // The new session must be visible, so leave a filter that would hide it.
    setFilter((current) => (current === session.status ? current : 'All'))
    setIsFormOpen(false)
  }

  if (list.status === 'loading') {
    return <p role="status">Loading sessions…</p>
  }

  if (list.status === 'error') {
    return (
      <div role="alert">
        <p className="error">Sessions could not be loaded.</p>
        <button type="button" onClick={retry}>
          Try again
        </button>
      </div>
    )
  }

  const visibleSessions =
    filter === 'All'
      ? list.sessions
      : list.sessions.filter((session) => session.status === filter)

  return (
    <>
      <div className="toolbar">
        <label>
          Status{' '}
          <select
            name="status"
            value={filter}
            onChange={(event) => setFilter(event.target.value as Filter)}
          >
            {FILTERS.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
        {isFormOpen ? null : (
          <button type="button" onClick={() => setIsFormOpen(true)}>
            New session
          </button>
        )}
      </div>

      {isFormOpen ? (
        <CreateSessionForm
          onCreated={handleCreated}
          onCancel={() => setIsFormOpen(false)}
        />
      ) : null}

      {visibleSessions.length === 0 ? (
        <p>No sessions to show.</p>
      ) : (
        <ul className="session-list" aria-label="Sessions">
          {visibleSessions.map((session) => (
            <li key={session.id} className="session">
              <span className="session-title">{session.title}</span>
              <span>{session.status}</span>
              <time dateTime={session.startsAt}>
                {dateFormat.format(new Date(session.startsAt))}
              </time>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
