---
name: balda-tests
description: Write, review, debug or speed up Go tests in baldaworks/balda (Core, Gateway and CLI). Use for suite selection, build tags, SQLite and PostgreSQL fixtures, race failures, timeouts and duplicate coverage. The standalone Laravel Go Backoffice has its own testing conventions.
---

# Balda Go tests

Read the target checkout's `AGENTS.md`, `CONTRIBUTING.md` and
`docs/architecture/testing-and-evals.md`. Check the nearest tests for the
same contract. Paths below are relative to the Balda repository.

## Choose the smallest test that can catch the failure

Identify the observable outcome and the dependency that must be real.
Extend an existing case or table when it already exercises that boundary.
For optimization work, preserve the assertions and compare the original
cases before adding coverage. Avoid checks for names of removed features.

| Behavior | File suffix | Build constraint | Task target |
| --- | --- | --- | --- |
| Logic with in-memory fakes, no database, listeners or child processes | `_test.go` | `unit \|\| (!integration && !e2e)` | `test` |
| Real storage, broker, socket or child process | `_integration_test.go` | `integration` | `test:integration` |
| Product flow through CLI, HTTP or application lifecycle | `_e2e_test.go` | `e2e` | `test:e2e` |

Put the constraint above the package declaration with a blank line after it.
The filename alone does not select a suite. For example, a unit file starts with

```go
//go:build unit || (!integration && !e2e)

package jobs
```

Keep platform constraints and parenthesize the suite expression when combining
them. Split mixed files. Put shared helpers in `*_fixture_test.go` with the
union of the consumers' tags, e.g. `//go:build integration || e2e`. Keep test
entry points in a single suite. Check each affected suite separately because
`test:all` can hide a missing helper.

For example, `internal/apps/balda/jobs/projector_test.go` records what the
projector writes. Replay after restart needs durable state and belongs in
`projector_integration_test.go`. Keep shared transport cases in the common
matrix and adapter-specific behavior beside the adapter.

## Keep database setup cheap and isolated

Outside `internal/apps/balda/state`, use the existing `statetest` package
from `internal/apps/balda/statetest`. A typical integration fixture opens
a private copy of the migrated empty SQLite database.

```go
provider, err := state.NewSQLiteProvider(t.Context(), statetest.TempSQLite(t))
if err != nil {
    t.Fatal(err)
}
t.Cleanup(func() { _ = provider.Close() })
```

- For a path consumed by the application, call `statetest.SeedSQLite(t, path)`
  once on a new absolute path under `t.TempDir()`. Reopen that same file to
  check persistence. Each test binary builds its own template on first use.
  A new `:memory:` database still runs the migrations.
- For repeated populated setup, close writers and capture a clean baseline
  with `statetest.SnapshotSQLite(t, path)`. Use `snapshot.Seed(t, newPath)`
  for each case. Share immutable bytes only.
- Inside package `state`, use `tempSQLitePath(t)` or `sqlitePathAt(t, previous)`
  from `sqlite_fixture_test.go` to avoid an import cycle. For upgrades, insert
  historical data into the predecessor copy and run the real migration.
  Keep initial creation, corruption and recovery tests on their actual inputs.
- For backend-specific contracts, preserve `integration && sqlite` or
  `integration && postgres`. Reuse the provider contract harness. Sequential
  PostgreSQL cases can reuse a reset schema. Close handles and remove any
  triggers or functions the case installs. Use disposable databases only.

## Exercise and measure

Run from the workspace root. Set `WORK` to the plain name of the worktree
being edited. The equivalent `task balda:test` family runs the pinned checkout.

```sh
GOFLAGS='-count=1 -v' PACKAGES=./internal/apps/balda/jobs \
  RUN='^TestEventProjectorReplayAfterRestartRemainsIdempotent$' \
  task worktree:run PROJECT=balda WORK="$WORK" TARGET=test:integration
```

Confirm the named case ran and passed. An empty selection can exit successfully.
Use `qa:db` for state contracts on SQLite and disposable Docker PostgreSQL.
For shared fixture changes, rerun affected cases with `-shuffle=on -count=2`
in `GOFLAGS`. Clear filters before running the repository gates. The default
`test` runs unit tests under race detection. `test:all` combines the three
suites. Dedicated backend checks and opt-in hosts remain separate.

For timeouts, separate build, fixture setup and execution with `test:timing`.
Pass the suite tags through `GOFLAGS`, for example `GOFLAGS=-tags=integration`.
Compare repeated runs with the same package selection, flags and warm build
cache. Check `timeline.tsv` for matching run and skip events, including subtests.
Use `timing.md` for elapsed times. Run measurements sequentially. Prefer
waiting for a completion signal to sleeping, build helper executables outside
timed sections and retain the deadlines under test.
