import { delay, http, HttpResponse } from 'msw'
import { setupWorker } from 'msw/browser'
import { handlers } from './handlers.ts'

const SLOW_MS = 3000

// Manual-check scenarios, e.g. /?mock=list-error. The parameter is read on every
// request, so removing it from the URL lets a retry succeed without a reload.
const scenarioHandler = http.all('/api/sessions', async ({ request }) => {
  const scenario = new URLSearchParams(window.location.search).get('mock')
  if (scenario === 'slow') {
    await delay(SLOW_MS)
  }
  if (
    (scenario === 'list-error' && request.method === 'GET') ||
    (scenario === 'create-error' && request.method === 'POST')
  ) {
    return new HttpResponse(null, { status: 500 })
  }
  // No response: the default handler answers.
})

export const worker = setupWorker(scenarioHandler, ...handlers)
