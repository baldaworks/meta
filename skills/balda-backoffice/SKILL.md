---
name: balda-backoffice
description: Design, implement or review Balda Backoffice UI and CRUD flows in Laravel Go, Inertia, React, AdminLTE and Bootstrap. Use for screens, forms, tables, actions, navigation and responsive audits. Check Stitch and verify the affected states with Playwright.
---

# Balda Backoffice

Work in the standalone [Backoffice](https://github.com/baldaworks/backoffice).
Run tasks from the Baldaworks workspace root. Reuse the relevant worktree or
create one with `task worktree:add PROJECT=backoffice WORK=ui-review`.
Replace `ui-review` below with its plain work name.

## Establish the screen and behavior

- Match the route, role and state to [Balda · Backoffice in Stitch](https://stitch.withgoogle.com/projects/4792710364374043045).
  Read the design system, screen and relevant variants. Record their IDs.
  The old `/qa/ui/` titles are historical. Verify the live route in `routes/`
  and the Inertia component under `resources/js/pages/`. If a state has no
  exact reference, identify the closest pattern and report the gap.
- For a design change, update the affected Stitch screen first and inspect its
  preview. For a rendering defect, fix the implementation against the existing
  design. Reimport only on explicit request. The legacy gallery capture tasks
  depend on a retired Core CLI.
- For a full audit, inventory routes and page components, including tabs,
  dialogs, wizard steps, account and sign-in pages, errors and recovery flows.
  Track which states were actually opened, with which role and viewport.
  A passing list test covers only the scenarios it exercises.

## Implement with existing components

Follow the request from the Laravel Go handler through the typed Core client
to the Inertia props and React page. Keep validation, authorization and data
access on the server. Preserve Core permissions, version checks and redirects.
Use the matching Laravel Go skills for changes to forms, routes and tests.

### Layout, forms and actions

- Reuse `resources/js/Layout.tsx` for the authenticated shell, navigation and
  page actions. Use the AdminLTE theme, Bootstrap 5.3 grid, cards, controls,
  buttons and icons. Check existing styles in `resources/css/app.css` before
  adding scoped CSS. Keep header actions aligned and card corners intact.
- Use Inertia `Form` or `useForm` following the nearest editor, e.g.
  `pages/ScheduleEditor.tsx`. Preserve the route's method, action, payload,
  expected version and return URL. Associate labels, hints and field errors
  with controls. Show form-level errors, keep safe input on validation failure
  and guard duplicate submits. Never repopulate stored secrets.
- For row actions follow `IntegrationControls.tsx`. Give icon buttons accessible
  names and use Bootstrap Tooltip with cleanup. Keep actions usable by touch
  and keyboard. Avoid CSS tooltips clipped by table overflow.
- Reuse `ConfirmAction.tsx` for simple confirmed POSTs and `Confirm` or `Modal`
  from `Modal.tsx` for custom dialogs. Preserve required acknowledgements and
  dedicated review flows. Mount dialogs only while open. Test cancel, Escape,
  focus return, busy state and exactly one request on confirmation.

### Lists and return navigation

Use the exports from `resources/js/GridFilters.tsx`. See `pages/Plugins.tsx`
for an embedded toolbar and `pages/ChatArchive.tsx` for a standalone card.

- Use `GridFilters`, `GridSearch` and `GridSelect` for GET filters. Keep the
  applied query in the URL. Refresh default values when navigation changes
  the applied filters. Put hints in `below` so fields and buttons line up.
- Use `SortHeading` for supported ascending/descending column sorting and
  `GridPagination` with server-provided links. Changing filters or sort starts
  on page one. Preserve the other applied parameters. Reset clears the query.
  Never sort or filter just the current page of a server-paginated result.
- Preserve query context through details, edit, cancel and save. Check the
  last row on a page after deletion. Distinguish an empty collection from no
  matches. Wrap long values and keep secondary data accessible on mobile.

## Verify affected states

Run the browser suite for UI changes. It builds the app and tests synthetic
Core data in Chromium at 1280 and 390 px, including a mobile bearer session.
Use `balda-tests` for suite selection and fixtures. Run the unit and integration
suites for changes to server behavior, including Laravel routes and Inertia props.

```sh
task worktree:run PROJECT=backoffice WORK=ui-review TARGET=test
task worktree:run PROJECT=backoffice WORK=ui-review TARGET=test:integration
task worktree:run PROJECT=backoffice WORK=ui-review TARGET=test:e2e
```

Add targeted regression coverage for gaps. In Playwright, inspect desktop and
mobile against Stitch. Exercise relevant create, read, edit and delete flows,
validation, pending and denied states, filters, sorting, paging, back navigation
and reload. Check long content, overflow, logo hover, focus and mobile menus.
Wait for Bootstrap transitions and restored focus instead of fixed sleeps.

For interactive review, build first and point the preview at a local Core.
The preview uses its own session database and sends writes to that Core.

```sh
BALDA_CORE_URL=http://127.0.0.1:8095/api/core/v1 task backoffice:preview WORK=ui-review
```

For integration changes, follow the [integration browser suite](https://github.com/baldaworks/backoffice#integration-browser-suite).
It creates and deletes records. Use a disposable loopback Core with synthetic
messengers. In separate terminals start the Core fixture, run the built preview
with its printed API URL exported as `BALDA_CORE_URL`, then run the wizard suite
with the fixture's `BACKOFFICE_QA_PASSWORD` exported. Stop both servers afterward.

```sh
task worktree:run PROJECT=balda WORK=ui-review TARGET=qa:integration-browser
task worktree:run PROJECT=backoffice WORK=ui-review TARGET=preview
BACKOFFICE_QA_URL=http://127.0.0.1:8097 task worktree:run PROJECT=backoffice WORK=ui-review TARGET=browser:integrations
```

For a requested [MF](https://balda.metalagman.dev/) review, use the published
root routes. Keep live checks read-only unless writes are authorized. Never run
the disposable integration suite there. Use a human session for personal
account pages. Revoke temporary credentials after testing and redact sensitive
data in evidence. Report routes, Stitch IDs, widths, results and gaps. Clearly
distinguish deployed behavior, local builds and simulated responses.
