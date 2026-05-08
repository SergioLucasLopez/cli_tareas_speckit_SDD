# Data Model: Task CLI

**Branch**: `001-task-cli-core` | **Date**: 2026-05-07

---

## Entity: Task

Represents a single personal task.

| Field | Type | Constraints | Default |
|---|---|---|---|
| `id` | INTEGER | PRIMARY KEY, AUTOINCREMENT, NOT NULL | — (auto) |
| `title` | TEXT | NOT NULL, length > 0 after trim | — (required) |
| `description` | TEXT | NULL allowed | NULL |
| `status` | TEXT | NOT NULL, CHECK IN ('todo','in-progress','done') | 'todo' |
| `priority` | TEXT | NOT NULL, CHECK IN ('high','medium','low') | 'medium' |
| `createdAt` | TEXT | NOT NULL, `YYYY-MM-DDTHH:MM:SS` local time | current local timestamp |

### SQLite Schema

```sql
CREATE TABLE IF NOT EXISTS tasks (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  title       TEXT    NOT NULL CHECK(length(trim(title)) > 0),
  description TEXT,
  status      TEXT    NOT NULL DEFAULT 'todo'
                CHECK(status IN ('todo', 'in-progress', 'done')),
  priority    TEXT    NOT NULL DEFAULT 'medium'
                CHECK(priority IN ('high', 'medium', 'low')),
  createdAt   TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%S', 'now', 'localtime'))
);
```

### TypeScript Type

```typescript
type Status   = 'todo' | 'in-progress' | 'done'
type Priority = 'high' | 'medium' | 'low'

interface Task {
  id:          number
  title:       string
  description: string | null
  status:      Status
  priority:    Priority
  createdAt:   string   // 'YYYY-MM-DDTHH:MM:SS' local time, stored as TEXT in SQLite
}
```

---

## State Transition Matrix

```
        ┌──────────┐
        │   todo   │
        └────┬─────┘
             │ status <id> in-progress
             ▼
     ┌───────────────┐  status <id> todo
     │  in-progress  │──────────────────────────────► (backlog)
     └───────┬───────┘
             │ status <id> done
             ▼
      ┌─────────────┐
      │    done     │
      └──────┬──────┘
             │ status <id> in-progress (reactivar)
             └──────────────────────────────────────► in-progress
```

**Valid transitions**:

| From | To | Allowed |
|---|---|---|
| `todo` | `in-progress` | ✅ |
| `in-progress` | `done` | ✅ |
| `in-progress` | `todo` | ✅ (devolver al backlog) |
| `done` | `in-progress` | ✅ (reactivar) |
| `todo` | `done` | ❌ Must pass through `in-progress` first |
| `done` | `todo` | ❌ Must reactivate to `in-progress` first |

**Implementation** (as a plain object in `db/tasks.ts`):

```typescript
const VALID_TRANSITIONS: Record<Status, Status[]> = {
  'todo':        ['in-progress'],
  'in-progress': ['done', 'todo'],
  'done':        ['in-progress'],
}
```

---

## Validation Rules

| Field | Rule | Error message |
|---|---|---|
| `title` (create) | Must be provided and non-empty after trim | `"Title is required"` |
| `title` (update) | If provided, must be non-empty after trim | `"Title cannot be empty"` |
| `description` (update) | Empty string `""` sets field to NULL | (no error) |
| `priority` | Must be `high`, `medium`, or `low` | `"Invalid priority. Use: high, medium, low"` |
| `status` | Must be `todo`, `in-progress`, or `done` | `"Invalid status. Use: todo, in-progress, done"` |
| `id` | Must be a positive integer | `"ID must be a positive integer"` |
| transition | Must be in VALID_TRANSITIONS | `"Cannot transition from '<current>' to '<target>'. Allowed: <list>"` |
| task not found | ID must exist in DB | `"Task #<id> not found"` |

---

## Display Format

The `list` command renders tasks as a plain-text table:

```
ID   Title                          Status       Priority   Created
─────────────────────────────────────────────────────────────────────
1    Preparar presentación          todo         medium     2026-05-07 14:30
2    Deploy a producción            in-progress  high       2026-05-07 09:15
3    Comprar leche                  done         low        2026-05-05 18:00
```

- `Created` column format: `YYYY-MM-DD HH:MM` (local time, per clarification Q2).
- Columns are padded with spaces; title is truncated at 30 characters with `…` if longer.
- Ordered: newest first (descending `createdAt`).
