# Verification: Training Sessions Workspace

Task ID: `ai-certification`
Command run: 2026-12-16 08:19 CET
Updated: 2026-12-16 08:30 CET, because the developer recorded a manual browser observation after the command run
Updated: 2026-12-16 08:34 CET, because the developer then reported on the three `?mock=` scenarios
Surface: uncommitted working tree on `main`, based on `0d49b43`
Environment: Linux, Node.js 24.15.0, npm 11.12.1

## Verdict: PASS

All four project checks passed and the development server started and responded.

All 25 acceptance criteria now have evidence. D3, the only one open after the command run, is covered by the developer's manual browser observation.

### Basis of the update

- No source, test or configuration file has been modified since the command run. The newest one dates from 08:07. Apart from editor settings in the ignored `.idea/` folder, only this file and `workflow-log.md` have changed.
- The checks were therefore not repeated. The command results below are from the 08:19 run.

## Commands

All commands were run from the repository root.

| Command | Exit code | Decisive output |
| --- | --- | --- |
| `npm run typecheck` | 0 | `tsc` reported no errors |
| `npm run lint` | 0 | `oxlint` reported no errors or warnings |
| `npm test` | 0 | `Test Files 1 passed (1)`, `Tests 14 passed (14)` |
| `npm test -- --reporter=verbose` | 0 | 14 passed. Run only to record the test names used below. |
| `npm run build` | 0 | `21 modules transformed`, `built in 93ms` |
| `npm run dev` | Stopped by signal | `VITE v8.4.3 ready in 126 ms`, `Local: http://localhost:5173/` |

### Development server

- No server was listening on ports 5170-5179 before the start.
- `/`, `/src/main.tsx`, `/src/App.tsx` and `/mockServiceWorker.js` each returned HTTP 200. The page title was `Training Sessions`.
- These were plain HTTP requests. They do not show that the page renders or that the mock worker starts.
- The first stop attempt missed the server process. After confirming that the process was the one started by this run, it was stopped. A later request was refused and nothing was listening on port 5173.

## Acceptance criteria

"Test" means a named test in `src/App.test.tsx` that passed in this run. Tests run in jsdom, not in a real browser.

| ID | Evidence | Status |
| --- | --- | --- |
| L1 | Test T1 | Verified |
| L2 | Tests T1 and T2 for the initial load. Loading during a retry: code inspection of `retry()` in `SessionsWorkspace.tsx`. | Verified |
| L3 | Test T2 | Verified |
| L4 | Test T2 | Verified |
| L5 | Test T4 | Verified |
| F1 | Test T1 | Verified |
| F2 | Test T3 | Verified |
| F3 | Test T3 | Verified |
| F4 | Test T3. Single selection: code inspection of the native `<select>`. | Verified |
| V1 | Tests T5 to T9 open the form and use both fields | Verified |
| V2 | Test T5: short, long and blank title | Verified |
| V3 | Test T6 (3 characters) and test T7 (80 characters) | Verified |
| V4 | Test T6 | Verified |
| V5 | Test T5: missing and past start. Exactly equal to now: code inspection of `validate()` in `CreateSessionForm.tsx`, which requires a time strictly later than now. | Verified |
| V6 | Test T5 | Verified |
| S1 | Test T6 | Verified |
| S2 | Test T8 | Verified |
| S3 | Test T6 | Verified |
| S4 | Test T6 | Verified |
| S5 | Test T6 | Verified |
| S6 | Test T7 | Verified |
| S7 | Test T9 | Verified |
| D1 | Code inspection: the only `fetch` call is in `src/sessions/api.ts`, and nothing in `src/sessions/` imports from `src/mocks/` | Verified |
| D2 | `npm test` passed, including filtering (T3) and successful creation (T6, T7) | Verified |
| D3 | `npm run dev` starts and responds. The developer exercised the list, filter and create flow in a browser; see below. | Verified by the developer's observation |

### D3: developer's manual browser observation

Source: the Manual Browser Observation section of `workflow-log.md`. The developer performed and reported this check; the `verify` role did not repeat it.

- **List:** 4 sessions appeared, with the dropdown on `All` by default.
- **Filter:** the dropdown offered `All`, `Scheduled`, `Completed` and `Cancelled`. The developer reported that filtering behaved correctly.
- **Create:** a session titled "Test" with a random date and time was added to the list as `Scheduled`.
- **Cancel:** clicking `Cancel` hid the form.
- **Scenarios:** the developer reported that `?mock=list-error`, `?mock=slow` and `?mock=create-error` work.

Separately, `create-error` was run once in an automated browser at 08:32, after the developer first saw no effect from it. Submitting valid data showed the error, kept the input and added nothing to the list. After the parameter was cleared, submitting again added the session.

It does not cover:

- which browser was used;
- how many sessions each status showed;
- validation messages;
- the switch to `All` after creation;
- recovery after the simulated errors.

Apart from the browser name, automated tests cover this behavior in jsdom.

## Failures

None.

## Skipped checks

- Browser checks M1 to M8 from the implementation plan were not performed by the `verify` role. The developer's observation covers M1 and, in general terms, M4. It covers creation from M6, but not the filter switch. For M2, M3 and M8, the developer reported that the scenarios work, but did not mention recovery. M5 and M7 were not reported.
- `npm run preview`. The plan does not call for it, and production builds have no mock or backend.
- Formatting and end-to-end tests. The repository defines no scripts for them.

## Deferred review findings

The developer deferred all five findings in `review.md`. All are low severity, and none block the main flow.

1. Focus is lost when the form opens or closes.
2. Three test gaps: a date/time exactly equal to now, loading during retry, and the timing of the request count in T5.
3. T8 depends on a 100 ms window.
4. Some characters, such as most emoji, count as two or more in the title length.
5. `CreateSessionForm.tsx` uses a deprecated React type.

## Unverified items

- In a real browser: validation messages, the switch to `All` after creation, and duplicate-submit prevention.
- The browser used for the manual check, and the number of sessions shown for each status.
- Recovery after `?mock=list-error` in a real browser.
- The native date/time picker, appearance, dark mode and narrow screens.

## Scope

`git status` was the same before and after the 08:19 checks. `package.json`, `package-lock.json` and the configuration files are unchanged from `0d49b43`. That run wrote this file, the expected build output in `dist/`, and tool caches under the ignored `node_modules/`. The later updates changed only this file and `workflow-log.md`.
