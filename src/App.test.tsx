import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { delay, http, HttpResponse } from 'msw'
import { beforeEach, expect, test } from 'vitest'
import App from './App.tsx'
import { server } from './mocks/server.ts'
import type { Session } from './sessions/api.ts'

const SESSIONS_URL = '/api/sessions'

const sessions: Session[] = [
  {
    id: '1',
    title: 'React basics',
    status: 'Scheduled',
    startsAt: new Date(2099, 0, 2, 10, 30).toISOString(),
  },
  {
    id: '2',
    title: 'Git workshop',
    status: 'Completed',
    startsAt: new Date(2020, 4, 6, 14, 0).toISOString(),
  },
  {
    id: '3',
    title: 'CSS clinic',
    status: 'Cancelled',
    startsAt: new Date(2099, 2, 4, 9, 15).toISOString(),
  },
]

function mockList(items: Session[]) {
  server.use(http.get(SESSIONS_URL, () => HttpResponse.json(items)))
}

beforeEach(() => mockList(sessions))

async function findRows() {
  return within(
    await screen.findByRole('list', { name: 'Sessions' }),
  ).getAllByRole('listitem')
}

function statusFilter() {
  return screen.getByRole('combobox', { name: 'Status' })
}

function titleInput() {
  return screen.getByRole('textbox', { name: 'Title' })
}

function startInput() {
  return screen.getByLabelText('Start date and time')
}

async function openForm(user: UserEvent) {
  await user.click(await screen.findByRole('button', { name: 'New session' }))
}

async function submitForm(
  user: UserEvent,
  values: { title: string; start: string },
) {
  await user.clear(titleInput())
  if (values.title) await user.type(titleInput(), values.title)
  await user.clear(startInput())
  if (values.start) await user.type(startInput(), values.start)
  await user.click(screen.getByRole('button', { name: 'Create session' }))
}

function expectLoadingShown() {
  expect(screen.getByText('Loading sessions…')).toBeInTheDocument()
}

function expectNoLoading() {
  expect(screen.queryByText('Loading sessions…')).not.toBeInTheDocument()
}

test('T1: shows loading, then every session with title, status and start', async () => {
  render(<App />)
  expectLoadingShown()

  const rows = await findRows()
  expectNoLoading()
  expect(statusFilter()).toHaveValue('All')
  expect(rows).toHaveLength(3)
  expect(rows[0]).toHaveTextContent(
    /React basics.*Scheduled.*Jan 2, 2099, 10:30\sAM/,
  )
  expect(rows[1]).toHaveTextContent(
    /Git workshop.*Completed.*May 6, 2020, 2:00\sPM/,
  )
  expect(rows[2]).toHaveTextContent(
    /CSS clinic.*Cancelled.*Mar 4, 2099, 9:15\sAM/,
  )
})

test('T2: a list failure can be retried without a reload', async () => {
  const user = userEvent.setup()
  server.use(
    http.get(SESSIONS_URL, () => new HttpResponse('boom', { status: 500 })),
  )
  render(<App />)

  const alert = await screen.findByRole('alert')
  expect(alert).toHaveTextContent('Sessions could not be loaded.')
  expect(alert).not.toHaveTextContent(/500|boom/)
  expectNoLoading()

  mockList(sessions)
  await user.click(screen.getByRole('button', { name: 'Try again' }))

  expect(await findRows()).toHaveLength(3)
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

test('T3: filters by one status and back to All', async () => {
  const user = userEvent.setup()
  render(<App />)
  await findRows()

  for (const session of sessions) {
    await user.selectOptions(statusFilter(), session.status)
    expect(statusFilter()).toHaveValue(session.status)
    const rows = await findRows()
    expect(rows).toHaveLength(1)
    expect(rows[0]).toHaveTextContent(session.title)
  }

  await user.selectOptions(statusFilter(), 'All')
  expect(await findRows()).toHaveLength(3)
})

test('T4: a status without sessions shows an empty message', async () => {
  const user = userEvent.setup()
  mockList(sessions.filter((session) => session.status !== 'Cancelled'))
  render(<App />)
  await findRows()

  await user.selectOptions(statusFilter(), 'Cancelled')

  expect(screen.getByText('No sessions to show.')).toBeInTheDocument()
  expect(screen.queryByRole('list')).not.toBeInTheDocument()
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  expectNoLoading()
})

const TITLE_ERROR = 'Title must be 3 to 80 characters long.'
const START_ERROR = 'Start must be a date and time in the future.'
const FUTURE = '2099-06-07T10:30'

test.each([
  { name: 'short title', title: 'ab', start: FUTURE, field: 'title' },
  { name: 'long title', title: 'x'.repeat(81), start: FUTURE, field: 'title' },
  { name: 'blank title', title: '     ', start: FUTURE, field: 'title' },
  { name: 'missing start', title: 'Valid', start: '', field: 'start' },
  {
    name: 'past start',
    title: 'Valid',
    start: '2020-01-01T10:00',
    field: 'start',
  },
])('T5: rejects a $name', async ({ title, start, field }) => {
  const user = userEvent.setup()
  let posts = 0
  server.use(
    http.post(SESSIONS_URL, () => {
      posts += 1
      return new HttpResponse(null, { status: 500 })
    }),
  )
  render(<App />)
  await openForm(user)
  await submitForm(user, { title, start })

  const [invalid, valid, message] =
    field === 'title'
      ? [titleInput(), startInput(), TITLE_ERROR]
      : [startInput(), titleInput(), START_ERROR]
  expect(invalid).toBeInvalid()
  expect(invalid).toHaveFocus()
  expect(invalid).toHaveAccessibleDescription(message)
  expect(valid).toBeValid()
  expect(titleInput()).toHaveValue(title)
  expect(startInput()).toHaveValue(start)
  expect(posts).toBe(0)
})

test('the form can be cancelled', async () => {
  const user = userEvent.setup()
  render(<App />)
  await openForm(user)
  await user.click(screen.getByRole('button', { name: 'Cancel' }))
  expect(screen.queryByRole('form')).not.toBeInTheDocument()
})

test('T6: creating under a hiding filter switches to All and shows the session', async () => {
  const user = userEvent.setup()
  const bodies: unknown[] = []
  server.use(
    http.post(SESSIONS_URL, async ({ request }) => {
      bodies.push(await request.clone().json())
      // No response: the default handler creates the session.
    }),
  )
  render(<App />)
  await findRows()
  await user.selectOptions(statusFilter(), 'Completed')
  await openForm(user)
  await submitForm(user, { title: '  Vue  ', start: FUTURE })

  const title = await screen.findByText('Vue')
  expect(statusFilter()).toHaveValue('All')
  expect(await findRows()).toHaveLength(4)
  expect(title.closest('li')).toHaveTextContent(
    /Vue.*Scheduled.*Jun 7, 2099, 10:30\sAM/,
  )
  expect(screen.queryByRole('form')).not.toBeInTheDocument()
  expect(bodies).toEqual([
    { title: 'Vue', startsAt: new Date(FUTURE).toISOString() },
  ])
})

test('T7: creating under a matching filter keeps the filter', async () => {
  const user = userEvent.setup()
  const longTitle = 'x'.repeat(80)
  render(<App />)
  await findRows()
  await user.selectOptions(statusFilter(), 'Scheduled')
  await openForm(user)
  await submitForm(user, { title: longTitle, start: FUTURE })

  expect(await screen.findByText(longTitle)).toBeInTheDocument()
  expect(statusFilter()).toHaveValue('Scheduled')
  expect(await findRows()).toHaveLength(2)
})

test('T8: a pending create cannot be submitted twice', async () => {
  const user = userEvent.setup()
  let posts = 0
  server.use(
    http.post(SESSIONS_URL, async () => {
      posts += 1
      await delay(100)
      // No response: the default handler creates the session.
    }),
  )
  render(<App />)
  await openForm(user)
  await user.type(titleInput(), 'Vue basics')
  await user.type(startInput(), FUTURE)
  await user.dblClick(screen.getByRole('button', { name: 'Create session' }))
  expect(screen.getByRole('button', { name: 'Creating…' })).toBeDisabled()
  await user.type(titleInput(), '{Enter}')
  // Bypasses the disabled button, so only the submit guard can stop it.
  fireEvent.submit(screen.getByRole('form'))

  expect(await screen.findAllByText('Vue basics')).toHaveLength(1)
  expect(posts).toBe(1)
})

test('T9: a failed create keeps the input and can be submitted again', async () => {
  const user = userEvent.setup()
  server.use(
    http.post(SESSIONS_URL, () => new HttpResponse('boom', { status: 500 }), {
      once: true,
    }),
  )
  render(<App />)
  await openForm(user)
  await submitForm(user, { title: 'Vue basics', start: FUTURE })

  const alert = await screen.findByRole('alert')
  expect(alert).toHaveTextContent('The session could not be created.')
  expect(alert).not.toHaveTextContent(/500|boom/)
  expect(titleInput()).toHaveValue('Vue basics')
  expect(startInput()).toHaveValue(FUTURE)
  expect(await findRows()).toHaveLength(3)

  await user.click(screen.getByRole('button', { name: 'Create session' }))
  expect(await screen.findByText('Vue basics')).toBeInTheDocument()
  expect(await findRows()).toHaveLength(4)
})
