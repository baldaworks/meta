# Baldaworks workspace

- Never squash commits in any workspace repository. Preserve individual commits when merging branches and pull requests.
- Follow the instructions in the pinned project's `AGENTS.md` when editing product code under `projects/`.
- For feature work, create a project worktree with `task worktree:add` using a plain `WORK` name without a branch prefix, follow its checked-out `AGENTS.md`, and run its tasks with `task worktree:run`. Namespaced project tasks in meta operate on the pinned checkout.
- Run every workspace operation through the root `Taskfile.yml`, including project operations exposed through namespaced tasks. If a task is missing, add it first. Use the corresponding `task` command in runbooks and examples.
- Publish the product commit before updating its pin in meta. Keep shared procedures in the [workspace runbook](docs/runbooks/workspace.md).
- For Balda Backoffice UI work, use the APM-managed `balda-backoffice` skill. The Balda Backoffice Stitch project defines the UI.
- Use the APM-managed `balda-tests` skill when writing, reviewing, debugging or optimizing tests and CI in Balda Core, Gateway, CLI or Backoffice. For Laravel Go feature tests also use `testing-laravel-go-apps`.
