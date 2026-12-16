# Implementation Plan: Training Sessions Workspace

Task ID: `ai-certification`
Based on: [`requirements.md`](requirements.md) (including decisions Q1-Q7) and [`TASK.md`](../../frontend-accelerator-onboarding/TASK.md)
Status: ready for implementation

## Current and intended behavior

**Now:** `src/App.tsx` is the Vite starter page with a counter. MSW is installed but nothing starts it. One smoke test covers the counter.

**After:** `src/App.tsx` shows one workspace that loads sessions over HTTP from MSW, filters them by status, and creates a session that joins the list.

## Files

| File | Action | Responsibility |
| --- | --- | --- |
| `src/sessions/api.ts` | Create | Session types, status list, `listSessions` and `createSession`. The only file that calls `fetch`. |
| `src/sessions/SessionsWorkspace.tsx` | Create | Loads the list; owns list state, filter and form visibility; renders loading, error, empty and list views. |
| `src/sessions/CreateSessionForm.tsx` | Create | Owns field values, validation, pending state and submit error. Reports the created session to its parent. |
| `src/mocks/handlers.ts` | Create | Default GET and POST handlers and seed sessions. Shared by browser and tests. |
| `src/mocks/browser.ts` | Create | MSW worker, plus the manual-check scenarios. |
| `src/mocks/server.ts` | Create | MSW server for tests. |
| `src/main.tsx` | Change | Start the worker in development before rendering. |
| `src/App.tsx` | Change | Replace the starter page with the workspace. |
| `src/App.css` | Change | Replace the starter styles with the few styles the workspace needs. |
| `src/App.test.tsx` | Change | Replace the counter test with the feature tests. |
| `src/test/setup.ts` | Change | Start, reset and close the MSW server. Keep the existing `cleanup`. |
| `index.html` | Change | Page title only: `Training Sessions`. |
| `README.md` | Change | Replace "No handlers are defined yet" and list the manual-check scenarios. |
| `src/assets/hero.png`, `react.svg`, `vite.svg`, `public/icons.svg` | Remove | Used only by the starter page. Confirm there are no remaining references first. |

`src/index.css`, `public/mockServiceWorker.js`, `package.json` and all configuration files stay unchanged.

## Provisional mock contracts

**These are not a confirmed backend contract.** They exist only for the mock. Mark them as provisional in `api.ts`.

```ts
type SessionStatus = 'Scheduled' | 'Completed' | 'Cancelled'
type Session = { id: string; title: string; status: SessionStatus; startsAt: string } // ISO 8601, UTC
type CreateSessionInput = { title: string; startsAt: string } // trimmed title, ISO 8601, UTC
```

| Request | Success | Failure |
| --- | --- | --- |
| `GET /api/sessions` | `200`, `Session[]` in display order | Any non-2xx status or network error |
| `POST /api/sessions` with `CreateSessionInput` | `201`, the created `Session`. The mock assigns `id` and `Scheduled`. | Any non-2xx status or network error |

- Both API functions throw on failure. The UI shows its own fixed message and never the thrown text or response body.
- The POST handler returns the new session without storing it. This is enough because the UI adds the response to the list and nothing refetches after a create. It also keeps tests isolated.
- Seed at least one session per status. Compute dates relative to the current time, so that `Scheduled` is always in the future and `Completed` in the past.

## MSW setup

The installed version is **MSW 3.0.11**. Its option for unmatched requests is `onUnhandledFrame`. The older `onUnhandledRequest` fails type-checking.

**Browser:** in `main.tsx`, when `import.meta.env.DEV` is true, dynamically import `src/mocks/browser.ts` and await `worker.start()` before rendering. Otherwise the first list request can be sent before the worker is ready. The mock is left out of production builds.

**Tests:** in `src/test/setup.ts`, call `server.listen({ onUnhandledFrame: 'error' })` before all tests, `server.resetHandlers()` after each, and `server.close()` after all. Single tests override responses with `server.use(...)`.

**Manual-check scenarios:** `browser.ts` places one extra handler before the default handlers. It reads the `mock` query parameter from `location.search` **on every request**, and returns nothing when the default handler should respond.

| URL | Effect |
| --- | --- |
| `/?mock=list-error` | GET returns 500 |
| `/?mock=create-error` | POST returns 500 |
| `/?mock=slow` | GET and POST respond after 3 seconds |

To recover without a reload, run `history.replaceState(null, '', '/')` in the console, then retry. A "fail once" mock would not work: React `StrictMode` runs the initial load twice in development, so the second request would hide the error.

## State and behavior

| State | Owner |
| --- | --- |
| List: `loading`, `error`, or `success` with sessions (one discriminated union) | `SessionsWorkspace` |
| Active filter: `All` or a status | `SessionsWorkspace` |
| Form open or closed | `SessionsWorkspace` |
| Title, date/time, field errors, submit error, pending | `CreateSessionForm` |

The visible sessions are derived from the list and filter during render, not stored.

- **Loading:** an effect requests the list with an `AbortController`, and its cleanup aborts. Results from an aborted request are ignored, so the `StrictMode` double run cannot show a false error. Show the loading text with `role="status"`.
- **Error and retry:** show a fixed message with `role="alert"` and a `Try again` button. Retry returns to `loading` and requests again.
- **Filter:** a labelled native `<select>` with `All` and the three statuses. It is single-select and always shows the active option.
- **Opening the form:** the `New session` button and the filter appear once the list has loaded. See [Points to note](#points-to-note).
- **Validation:** runs on submit. Use `noValidate` on the form so that the custom messages appear instead of browser popups. Trim the title before checking its length. Do not set `maxLength`, because it would count spaces that get trimmed. Compare the date/time with the current time at submission. Link each message to its field with `aria-describedby` and `aria-invalid`.
- **Date/time:** use `<input type="datetime-local">`. Its value is local time. Convert it to ISO UTC for the request, and show it in local time with an English format inside a `<time>` element.
- **Duplicate submission:** disable the submit button while pending, and also return early from the submit handler using a ref. The ref covers a second submit that arrives before React re-renders. Disable `Cancel` while pending too.
- **Create success:** append the returned session, then set the filter to `All` only if the active filter is neither `All` nor the new session's status, then close the form.
- **Create failure:** show an error with `role="alert"` in the form, keep the values and enable submission again.

## Implementation steps

| Step | Work | Depends on | Check |
| --- | --- | --- | --- |
| 1 | Add `api.ts` and `handlers.ts` | - | `npm run typecheck` |
| 2 | Add `server.ts` and update `setup.ts` | 1 | `npm test`: the counter test still passes |
| 3 | Add `browser.ts` with scenarios and update `main.tsx` | 1 | `npm run dev`: the console reports that mocking is enabled |
| 4 | Add `SessionsWorkspace` with loading, error, retry and list. Replace `App.tsx`, `App.css` and the counter test. | 2 | Tests T1 and T2 |
| 5 | Add the filter and empty message. Extend T1 to check that `All` is selected. | 4 | Tests T1, T3 and T4 |
| 6 | Add `CreateSessionForm` with validation, and open and cancel | 4 | Test T5 |
| 7 | Add submission, duplicate prevention, success and failure | 5, 6 | Tests T6 to T9 |
| 8 | Update `index.html` and `README.md`. Remove the unused starter assets. | 4 | All verification commands |

Steps 2 and 3 are independent of each other, as are steps 5 and 6.

## Tests

All tests go in `src/App.test.tsx`, which replaces the counter test. They render `<App />`, act as a user would and use MSW responses.

| ID | Test |
| --- | --- |
| T1 | Shows loading, then every session with title, status and date/time. `All` is selected. |
| T2 | List failure shows the error and no loading text. `Try again` then loads the sessions. |
| T3 | Selecting a status shows only its sessions. Selecting `All` shows them all again. |
| T4 | A status with no sessions shows the empty message, with no loading or error. |
| T5 | Invalid input sends no request, shows the message on the right field and keeps the values. Cases: title of 2 characters, 81 characters and only spaces; date/time missing and in the past. |
| T6 | Creating with a padded title under the `Completed` filter sends the trimmed title, switches to `All` and shows the session once as `Scheduled`. The form closes. |
| T7 | Creating under the `Scheduled` filter leaves the filter unchanged. |
| T8 | While a create is pending, a double click and Enter send only one request. |
| T9 | Create failure shows an error, keeps the values and adds nothing. Submitting again succeeds. |

T6 is the main-flow test that `TASK.md` requires. Run T6 or T7 with a 3-character title and the other with an 80-character title to cover V3.

Build test dates from local date parts, such as `new Date(2099, 0, 2, 10, 30)`, so that results do not depend on the time zone.

Optional later, not planned: a date/time exactly equal to now, network failure as distinct from a 500, and a slow response arriving after a retry.

## Acceptance criteria coverage

| Criterion | Step | Test or manual check |
| --- | --- | --- |
| L1 | 4 | T1, M1 |
| L2 | 4 | T1, T2, M2 |
| L3 | 4 | T2, M3 |
| L4 | 4 | T2, M3 |
| L5 | 5 | T4 |
| F1 | 5 | T1, M1 |
| F2 | 5 | T3, M4 |
| F3 | 5 | T3, M4 |
| F4 | 5 | T3, M4 |
| V1 | 6 | T5, M5 |
| V2 | 6 | T5, M5 |
| V3 | 6 | T6, T7 |
| V4 | 7 | T6 |
| V5 | 6 | T5, M5. The exactly-now case is checked by code review only. |
| V6 | 6 | T5, M5 |
| S1 | 7 | T6, T8 |
| S2 | 7 | T8, M7 |
| S3 | 7 | T6, M6 |
| S4 | 7 | T6, M6 |
| S5 | 7 | T6, M6 |
| S6 | 7 | T7 |
| S7 | 7 | T9, M8 |
| D1 | 1, 4 | Code review: only `api.ts` calls `fetch`, and nothing in `src/sessions/` imports from `src/mocks/` |
| D2 | 7 | `npm test` |
| D3 | 3, 7 | M1 to M6, recorded in `workflow-log.md` |

## Verification

Commands, from `package.json`:

```text
npm run typecheck
npm run lint
npm test
npm run build
npm run dev
```

Baseline before implementation: `typecheck`, `lint` and `test` pass. `build` was not run.

Manual browser checklist, using the URL that `npm run dev` prints:

- [ ] **M1** Open `/`. All seed sessions appear and `All` is selected.
- [ ] **M2** Open `/?mock=slow`. Loading text shows for about 3 seconds, then the list.
- [ ] **M3** Open `/?mock=list-error`. The error shows. Run `history.replaceState(null, '', '/')` in the console and click `Try again`. The list loads.
- [ ] **M4** Select each status, then `All`.
- [ ] **M5** Open the form and submit it empty, then with a past date. Each field shows its message.
- [ ] **M6** Select `Completed` and create a valid session. The filter switches to `All` and the session appears once as `Scheduled`.
- [ ] **M7** Open `/?mock=slow`, create a session and try to submit twice. The Network panel shows one POST.
- [ ] **M8** Open `/?mock=create-error` and submit valid data. The error shows and the values stay. Clear the parameter as in M3 and submit again. It succeeds.

In development the Network panel shows two initial GET requests because of `StrictMode`. This is expected.

## Points to note

No contradictions were found in `requirements.md`. Two gaps were settled in this plan:

1. **Creating before the list has loaded.** The requirements do not cover this. The plan offers `New session` only after a successful load, because a list response arriving after a create could drop the new session. The trade-off is that a trainer cannot create a session while the list is failing.
2. **Production builds.** They have no mock and no backend, so `npm run preview` will show the list error. `TASK.md` requires only the development flow.

## Risks

| Risk | Mitigation |
| --- | --- |
| MSW 3 differs from many published examples | Follow the option names above and the installed type definitions |
| The service worker cannot start, for example over plain HTTP on a non-localhost address, so the page stays blank | Use the localhost URL and check the console |
| Response data is trusted without runtime checks | Acceptable for a mock. Revisit when a real API exists. |
| `datetime-local` looks and behaves differently between browsers | Record which browser was used for the manual check |

## Open questions

None block implementation. Point 1 above is worth confirming during plan review.

## Readiness

**Ready for implementation.**
