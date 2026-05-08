# Quickstart: task-cli

**Branch**: `001-task-cli-core` | **Date**: 2026-05-07

## Prerequisites

- Node.js LTS (v20+): `node --version`
- npm: `npm --version`

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Register the `task` binary globally (development)
npm link
```

After `npm link`, the `task` command is available in your terminal.

> **Windows note**: Use Git Bash or WSL. In native PowerShell/cmd, run commands as
> `npx tsx src/index.ts <command>` instead of `task <command>`.

## Verify Installation

```bash
task --version   # should print the version from package.json
task --help      # should list all commands
```

## Usage Examples

```bash
# Create tasks
task add "Preparar presentación"
task add "Deploy a producción" --priority high --description "Desplegar v2.1"
task add "Comprar leche" -p low

# List tasks
task list
task list --status todo
task list --priority high
task list --status in-progress --priority high

# Change status (valid transitions only)
task status 1 in-progress
task status 1 done
task status 2 todo          # reopen or return to backlog

# Update fields
task update 1 --title "Preparar demo final"
task update 1 --priority low --description "Solo slides"
task update 1 --description ""   # clears the description

# Delete tasks
task delete 3               # asks for confirmation
task delete 3 --force       # skips confirmation

# Help per command
task add --help
task list --help
task status --help
task update --help
task delete --help
```

## Data Location

Tasks are stored at `~/.task-cli/tasks.db` (created automatically on first run).

To reset all data:
```bash
rm ~/.task-cli/tasks.db
```

## Validation Checklist (post-implementation)

Run through these manually to confirm the golden path and key error paths work:

- [ ] `task add "Test task"` → prints `Task #1 created: "Test task"`
- [ ] `task list` → shows table with the created task
- [ ] `task status 1 in-progress` → prints status update confirmation
- [ ] `task status 1 done` → prints status update confirmation
- [ ] `task status 1 in-progress` → prints status update confirmation (reactivar)
- [ ] `task status 1 todo` → prints error (`done → todo` invalid)
- [ ] `task status 1 in-progress` → prints status update confirmation (reactivar desde done)
- [ ] `task update 1 --title "Updated"` → prints `Task #1 updated.`
- [ ] `task update 1 --description ""` → clears description (verify via list)
- [ ] `task delete 1` → prompts; `n` cancels; `y` deletes
- [ ] `task delete 999 --force` → prints `Task #999 not found`
- [ ] `task add` (no title) → error with exit code 1
- [ ] `task status 1 done` when status is `todo` → error (invalid transition)
