# certification-app

React + TypeScript + Vite app for the Frontend Accelerator basic onboarding.

## Commands

| Command | Purpose |
| --- | --- |
| `npm install` | Install dependencies |
| `npm run dev` | Start the app (Vite prints the URL) |
| `npm test` | Run Vitest tests |
| `npm run typecheck` | Type-check with TypeScript |
| `npm run lint` | Lint with Oxlint |
| `npm run build` | Type-check and build for production |

HTTP mocking: MSW serves `/api/sessions` in development and in tests. Handlers are in `src/mocks/handlers.ts`, and the worker is at `public/mockServiceWorker.js`. Production builds include no mock, so `npm run preview` shows the list error.

To check failure and slow states by hand, open the dev URL with one of these parameters:

| Parameter | Effect |
| --- | --- |
| `?mock=list-error` | Loading the list fails |
| `?mock=create-error` | Creating a session fails |
| `?mock=slow` | Every response takes 3 seconds |

To recover without a reload, run `history.replaceState(null, '', '/')` in the browser console and retry.

Onboarding task: [`frontend-accelerator-onboarding/README.md`](frontend-accelerator-onboarding/README.md)
