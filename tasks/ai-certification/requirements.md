# Requirements: Training Sessions Workspace

Task ID: `ai-certification`
Scope source: [`TASK.md`](../../frontend-accelerator-onboarding/TASK.md)
Status: ready for planning. The developer accepted all proposed defaults on 2026-12-16; see [Decisions](#decisions)

## Goal

A trainer can open one workspace, see training sessions loaded from a mock API, filter them by status, and create a session that then appears in the list.

## How to read this document

- **Facts** come from `TASK.md` or the repository.
- **Assumptions (A)** are low-risk readings of gaps in `TASK.md`.
- **Decisions (Q)** were open questions that `TASK.md` leaves undefined. The developer has answered them, but they are not `TASK.md` requirements.
- Acceptance criteria that rely on a decision or an assumption name it in the "Basis" column. If it changes, only those criteria change.

## Facts

### From TASK.md

- The list shows each session's title, status and start date/time.
- The filter has an `All` option and filters by one status.
- The list has a loading state and one understandable, recoverable request-error state.
- Creating a session takes a title and a date/time. The title is 3 to 80 characters after trimming. The date/time must be in the future.
- Duplicate submission is prevented while the create request is pending.
- A useful validation message is shown.
- The successfully created session is added to the **visible** list.
- Mock data sits behind an HTTP client or equivalent replaceable request boundary. There is no backend service.
- At least one behavior-level automated test covers the main flow (filtering or successful creation).
- The list, filter and create flow is exercised once in a browser, and the actual observation is recorded.
- The existing framework, package manager, scripts and test stack are used. Unrelated code and configuration stay unchanged.

### From the repository

- The app is the Vite + React + TypeScript starter page (`src/App.tsx`). There is no sessions feature yet.
- MSW is installed and its worker is in `public/`. No handlers are defined.
- Vitest, Testing Library and jsdom are set up. The only test, `src/App.test.tsx`, checks the starter counter and is marked for replacement by feature tests.
- Available scripts: `dev`, `build`, `lint`, `preview`, `typecheck`, `test`.

## Acceptance criteria

### Sessions list

| ID | Criterion | Basis |
| --- | --- | --- |
| L1 | Given the list request succeeds, when the workspace opens, then every returned session is shown with its title, status and start date/time. | TASK.md |
| L2 | Given the list request is pending, then a loading state is visible. It disappears when the request succeeds or fails. | TASK.md |
| L3 | Given the list request fails, then an understandable error message is shown instead of the loading state, with no raw technical error text. | TASK.md |
| L4 | Given the list error is shown, when the user activates its retry control, then the list is requested again, and a successful response replaces the error with the sessions, without a page reload. | TASK.md, A1 |
| L5 | Given the request succeeded and no sessions match the current view, then a short empty message is shown that cannot be mistaken for loading or an error. | A2 |

### Status filter

| ID | Criterion | Basis |
| --- | --- | --- |
| F1 | When the workspace opens, then `All` is selected and all sessions are shown. | TASK.md, A3 |
| F2 | When the user selects a status, then only sessions with that status are shown. | TASK.md, Q1 |
| F3 | Given a status is selected, when the user selects `All`, then all sessions are shown again. | TASK.md |
| F4 | Exactly one filter option is active at a time, and the active option is visible to the user. | TASK.md, A3 |

### Create form: validation

| ID | Criterion | Basis |
| --- | --- | --- |
| V1 | The user can open the create form from the workspace. It has a title field and a date/time field. | TASK.md |
| V2 | Given the trimmed title has fewer than 3 or more than 80 characters, when the user submits, then no create request is sent and a message states the length rule. A title of only spaces is rejected. | TASK.md |
| V3 | Trimmed titles of exactly 3 and exactly 80 characters are accepted. | TASK.md |
| V4 | Given the title has leading or trailing spaces, when the session is created, then the trimmed title is sent and shown. | TASK.md, A4 |
| V5 | Given the date/time is missing, or is not later than the moment of submission, when the user submits, then no create request is sent and a message states that a future date and time is required. | TASK.md, A5 |
| V6 | Each validation message makes clear which field it concerns, and the entered values are kept. | TASK.md ("useful"), A6 |

### Create form: submission

| ID | Criterion | Basis |
| --- | --- | --- |
| S1 | Given valid input, when the user submits, then exactly one create request is sent. | TASK.md |
| S2 | Given a create request is pending, when the user tries to submit again by click or keyboard, then no second request is sent. | TASK.md |
| S3 | Given the create request succeeds, then the new session appears exactly once in the list with its title, status and start date/time, without a page reload. | TASK.md |
| S4 | The new session is shown with the status `Scheduled`. | Q2 |
| S5 | Given the active filter would hide the new session, when creation succeeds, then the filter switches to `All` and the new session is visible. | Q3 |
| S6 | Given the active filter already includes the new session, when creation succeeds, then the filter does not change. | Q3 |
| S7 | Given the create request fails, then an understandable error is shown, the entered values are kept, no session is added, and the user can submit again. | Q4 |

### Delivery

| ID | Criterion | Basis |
| --- | --- | --- |
| D1 | List and create data pass through a replaceable request boundary. UI code does not read mock data directly. | TASK.md |
| D2 | At least one behavior-level automated test covers filtering or successful creation and passes with `npm test`. | TASK.md |
| D3 | The app starts with `npm run dev`, and the list, filter and create flow is exercised once in a browser with the actual result recorded. | TASK.md |

## Non-goals

Listed as "Explicitly Optional" in `TASK.md`:

- session details, drawers or deep links;
- search or multiple filters;
- pagination;
- a complete API contract or scenario matrix;
- desktop/mobile screenshot sets;
- exhaustive responsive and accessibility validation;
- full test coverage;
- CI, deployment or a public URL;
- strict TypeScript migration or unrelated refactoring.

Also outside the required flow:

- a backend service;
- editing, deleting or changing the status of a session;
- authentication, roles or multiple trainers.

## Assumptions

| ID | Assumption |
| --- | --- |
| A1 | "Recoverable" means the user can retry from inside the page. |
| A2 | `TASK.md` does not mention an empty state. A one-line message is enough, because a filter can match nothing. |
| A3 | The filter is single-select and starts on `All`. |
| A4 | The trimmed title is the value that is stored, not only the value that is validated. |
| A5 | "Future" is checked at submission, in the user's local time zone. A time equal to the current moment is not in the future. There is no minimum lead time or maximum date. |
| A6 | Validation must appear at least on submission. Earlier feedback is allowed but not required. |
| A7 | The interface is in English only. |

## Decisions

`TASK.md` leaves all of these undefined. The developer accepted each decision on 2026-12-16.

| ID | Question | Decision | Effect |
| --- | --- | --- | --- |
| Q1 | What are the status values, and does the filter offer each one? | `Scheduled`, `Completed`, `Cancelled`, each selectable alongside `All` | Sets the mock data, filter options and F2 |
| Q2 | What status does a new session get? | `Scheduled`, with no status field in the form | Sets S4 |
| Q3 | What happens when the active filter hides the new session? | Switch the filter to `All`, because `TASK.md` says the session must join the *visible* list | Sets S5 and S6 |
| Q4 | What happens when the create request fails? | Show an error in the form, keep the input and allow resubmission | Sets S7 |
| Q5 | In what order are sessions listed, and where does a new one go? | Keep the order returned by the API and add the new session at the end | Guides the list. No criterion depends on it |
| Q6 | Must created sessions survive a page reload? | No | Guides the mock. No criterion depends on it |
| Q7 | What happens to the form after a successful create? | Close it, so that the list is in view | Guides the create flow. No criterion depends on it |

## Open questions

None.

## Readiness

**Ready for planning.** No open questions remain.

Left for planning: component structure, state ownership, the request client, mock handler design, and form and filter controls.
