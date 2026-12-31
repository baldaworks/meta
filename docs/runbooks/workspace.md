# Workspace operations

Run these tasks from the meta root. For the first checkout, see the [README](../../README.md#get-started).

## Sync the workspace

Check for local work before switching revisions. Preserve any edits or detached commits you want to keep.

```sh
task sync:status
task sync
```

`task sync` fast-forwards meta `main` and applies its pins. If it reports unpublished commits, `task sync:status` shows how local and remote main differ. To initialize submodules, retry a failed download, or return to the recorded pins after previewing a change, run

```sh
task sync:pins
```

## Sync a standalone checkout

To inspect the Svod release story from a fresh pinned checkout, restore the product tracker and read the story from the meta root.

```sh
task beads TRACKER_DIR=projects/svod -- bootstrap --yes
task beads TRACKER_DIR=projects/svod -- show svod-xak --long
task beads TRACKER_DIR=projects/svod -- children svod-xak
```

Fetch updates in the standalone clone and show its current branch status.

```sh
task sync:sibling:fetch PROJECT=knowl
```

To switch the standalone clone to `main` and fast-forward it, run

```sh
task sync:sibling PROJECT=knowl
```

Both commands accept any project in the [workspace project list](../../README.md). They look under `~/Projects` by default. Pass `PROJECTS_DIR=/path/to/projects` for another location.

## Change a shared pin

Start from the published pins. To preview the change to Balda's published `main`, run

```sh
task sync:pin:update PROJECT=balda
```

For a rollback, preview the previous Balda revision in meta's history instead.

```sh
task sync:pin:rollback PROJECT=balda
```

Review the displayed commits. To discard the preview, run `task sync:pins`. To record it and publish the current meta branch, run

```sh
task sync:pin:record PROJECT=balda
task sync:publish
```

Use the same `PROJECT` value throughout for the project you want to pin.

## Work on a project branch

Keep the meta checkout at its recorded pins. Create feature worktrees from the standalone clone at `~/Projects/<project>`. Pass `PROJECTS_DIR` on each command if your clones live elsewhere.

Pass a single name such as `WORK=chat-fix` to every command for that checkout. The root Taskfile creates branch `feature/chat-fix` under `<PROJECTS_DIR>/.worktrees/chat-fix/<project>`.

```sh
task worktree:add PROJECT=balda WORK=chat-fix
task worktree:list PROJECT=balda
task worktree:run PROJECT=balda WORK=chat-fix TARGET=arch-lint
task worktree:beads PROJECT=balda WORK=chat-fix -- ready --json
task worktree:git PROJECT=balda WORK=chat-fix -- status --short --branch
```

The first command fetches the project's published `main` and creates branch `feature/chat-fix` at `~/Projects/.worktrees/chat-fix/balda`. Use a distinct work name for each feature. To reproduce the exact Balda revision in the current meta commit, create a separate worktree with `BASE=pin`.

```sh
task worktree:add PROJECT=balda WORK=reproduce-chat BASE=pin
```

For a change spanning projects, reuse the work name across those projects. Each project gets its own branch and pull request. Run checks against each worktree and point any integration test at those checkouts.

```sh
task worktree:add PROJECT=knowl WORK=chat-fix
task worktree:run PROJECT=knowl WORK=chat-fix TARGET=wiki:validate
```

`worktree:run` uses the Taskfile in the selected worktree. Root commands such as `task balda:arch-lint` still use the pinned checkout. For projects without a Taskfile, add, list and remove are available.

Use the run ID from the failed check to inspect GitHub Actions. Balda's general Go job stores individual failures in the `test-timing` artifact under `test.log`.

```sh
task review:run -- view "$RUN_ID" -R baldaworks/balda --log-failed
task review:run -- download "$RUN_ID" -R baldaworks/balda -n test-timing -D "/tmp/balda-timing-$RUN_ID"
```

For a Balda Quickstart release, publish from the verified main commit. Use the successful run's full commit SHA as `REVISION`. Resolve and pull the three images anonymously, then run the browser checks on separate disposable projects. The pin task copies both tested files into the checkout for review.

```sh
task balda:publish-quickstart
task review:run -- list -R baldaworks/balda -w simple-image.yml -L 1 --json headSha,conclusion
REVISION="$REVISION" task worktree:run PROJECT=balda WORK="$WORK" TARGET=quickstart:bundle
tree=$(task --silent worktree:git PROJECT=balda WORK="$WORK" -- rev-parse --show-toplevel)
SIMPLE_COMPOSE="$tree/dist/simple/compose.yaml" task worktree:run PROJECT=balda WORK="$WORK" TARGET=backoffice:browser:simple
ADVANCED_COMPOSE="$tree/dist/advanced/compose.yaml" task worktree:run PROJECT=balda WORK="$WORK" TARGET=backoffice:browser:advanced
task worktree:run PROJECT=balda WORK="$WORK" TARGET=quickstart:pin
```

After merging the project branches, [update their shared pins](#change-a-shared-pin). Remove each clean worktree when finished. Removal keeps the local branch and stops if the worktree has pending changes.

```sh
task worktree:remove PROJECT=balda WORK=chat-fix
task worktree:remove PROJECT=knowl WORK=chat-fix
```

## Install agent skills

On first checkout, `task init` applies the recorded project pins and then runs `task apm:install`. To refresh skills after pulling changes, run `task apm:install` from the meta root. This uses the committed [lockfile](../../apm.lock.yaml) in frozen mode and installs skills under `.agents/skills/`. Edit workspace-owned skills under `skills/`; APM manages the installed copies.

For skills available across projects, run `task apm:install GLOBAL=true`. This installs the packages for the current user in all targets listed in [apm.yml](../../apm.yml), currently Codex and OpenCode. Rerun it after a manifest update if you use the global installation.

Use `$balda-tests` for Balda Core, Gateway, CLI and Backoffice. The
[skill](../../skills/balda-tests/SKILL.md) covers suite selection, isolated
database fixtures, Laravel HTTP tests and Playwright. In Backoffice, use
`test` for units, `test:integration` for HTTP and storage, and `test:e2e`
for Chromium. Run `test:postgres-sessions` and `test:redis` separately with Docker.
To check local skill sources against the installed copies, run `task apm:check-local`.

### Add or update a skill

1. Edit `dependencies.apm` in `apm.yml`. For a local skill, add its directory, for example `./skills/balda-backoffice`. For an upstream skill, use its repository path and commit SHA, following the existing Stitch entries. To upgrade one, change its pinned SHA.
2. Run `task apm:lock` to resolve the manifest, update `apm.lock.yaml` and install the result locally.
3. Run `task apm:install` to verify the frozen install. Review the manifest and lockfile together and commit them with any workspace-owned skill changes. The installed files and package cache are ignored by Git.

See the [APM documentation](https://microsoft.github.io/apm/) and the [Stitch skills guide](https://stitch.google.com/docs/skills/get-started/).

## Balda Backoffice UI

Use the standalone [Backoffice](https://github.com/baldaworks/backoffice) checkout at `~/Projects/backoffice`. Install the workspace skills with `task apm:install` and use `balda-backoffice`. Check the route and state in [Stitch](https://stitch.withgoogle.com/projects/4792710364374043045) before implementing UI changes. The original `/qa/ui/` gallery predates the Laravel Go application. Its capture and import commands depend on a retired Core CLI.

Run the browser suite with synthetic data, or open the built preview against a local Core instance. Replace `ui-review` with the worktree name.

```sh
task worktree:run PROJECT=backoffice WORK=ui-review TARGET=browser:test
BALDA_CORE_URL=http://127.0.0.1:8095/api/core/v1 task backoffice:preview WORK=ui-review
```

For integration changes, use the [disposable Core fixture](https://github.com/baldaworks/backoffice#integration-browser-suite). The suite creates and deletes data.

### Release Backoffice on mf

Run these tasks from the workspace root. Use the same `<work>` for the Balda, Backoffice, and assistant worktrees. The migration report lists each browser form and its Core operation. [Backoffice parity](backoffice-parity.md)

For a local packaging check, run `task qa:release-image PROJECT=balda WORK=<work>` and `task qa:release-image PROJECT=backoffice WORK=<work>`. Each builds the selected worktree’s committed HEAD from a Git archive and runs the image with networking disabled and `--help`. This leaves a local `<project>:qa-<revision>` image without publishing it.

1. Run `task worktree:run PROJECT=assistant WORK=<work> TARGET=k8s:mf:core:preflight`. Record both deployed image digests, the running Core source revision, and the persistent executable SHA-256. For the legacy one-time installer, use the verified executable SHA-256 as `core_upgrade_adopt_sha256`.
2. Run `task worktree:run PROJECT=assistant WORK=<work> TARGET=k8s:core:install:test`. Build Backoffice with `task worktree:run PROJECT=backoffice WORK=<work> TARGET=image`. Publish Core through `k8s:mf:core:publish-layer` with `BALDA_SOURCE_DIR`, `BALDA_COMMIT`, and a digest-pinned `BALDA_BASE_IMAGE`. Publish Backoffice through `k8s:mf:backoffice:publish` with `BACKOFFICE_REVISION`.
3. In `terragrunt/mf/balda/terragrunt.hcl`, pin the published Core image digest and source revision. Run `task worktree:run PROJECT=assistant WORK=<work> TARGET=k8s:mf:plan` and apply the reviewed plan with `TARGET=k8s:mf:apply`. Wait for Core readiness before changing the Backoffice image pin. Plan and apply the Backoffice pin separately.
4. Run `task worktree:run PROJECT=assistant WORK=<work> TARGET=k8s:mf:versions:verify` with the two published source revisions and digests in `BALDA_REVISION`, `BALDA_IMAGE_DIGEST`, `BACKOFFICE_REVISION`, and `BACKOFFICE_IMAGE_DIGEST`. Run `TARGET=k8s:mf:backoffice:verify` and `task backoffice:browser-smoke` for the HTTPS and authenticated Core checks.

For rollback, restore the recorded Backoffice image pin first if Core and Backoffice both need to roll back. Use the managed installer to apply the previous Core image digest and revision. It verifies the image binary, compares the persistent binary to the trusted hashes, and stores the displaced binary under `/state/backups/core-binaries/<sha256>`. If the installer reports an unknown SHA-256, inspect the override before attempting another rollout. Keep the existing database and its post-release writes during a binary rollback.
