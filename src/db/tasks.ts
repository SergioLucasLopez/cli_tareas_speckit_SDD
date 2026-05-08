import { db } from './init'

export type Status = 'todo' | 'in-progress' | 'done'
export type Priority = 'high' | 'medium' | 'low'

export interface Task {
  id: number
  title: string
  description: string | null
  status: Status
  priority: Priority
  createdAt: string
}

export const VALID_TRANSITIONS: Record<Status, Status[]> = {
  'todo': ['in-progress'],
  'in-progress': ['done', 'todo'],
  'done': ['in-progress'],
}

export function createTask(title: string, priority: Priority = 'medium', description?: string): Task {
  const stmt = db.prepare(`
    INSERT INTO tasks (title, priority, description) VALUES (?, ?, ?)
  `)
  const info = stmt.run(title, priority, description ?? null)
  return getTaskById(info.lastInsertRowid as number)!
}

export function getAllTasks(filters?: { status?: string; priority?: string }): Task[] {
  const conditions: string[] = []
  const params: string[] = []

  if (filters?.status) {
    conditions.push('status = ?')
    params.push(filters.status)
  }
  if (filters?.priority) {
    conditions.push('priority = ?')
    params.push(filters.priority)
  }

  const where = conditions.length > 0 ? ` WHERE ${conditions.join(' AND ')}` : ''
  const query = `SELECT * FROM tasks${where} ORDER BY createdAt DESC`

  return db.prepare(query).all(...params) as Task[]
}

export function getTaskById(id: number): Task | null {
  const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id)
  return (row as Task) ?? null
}

export function updateTaskStatus(id: number, newStatus: Status): string | null {
  const task = getTaskById(id)
  if (!task) return `Task #${id} not found`

  const allowed = VALID_TRANSITIONS[task.status]
  if (!allowed.includes(newStatus)) {
    return `Cannot transition from '${task.status}' to '${newStatus}'. Allowed from '${task.status}': ${allowed.join(', ')}`
  }

  db.prepare('UPDATE tasks SET status = ? WHERE id = ?').run(newStatus, id)
  return null
}

export function updateTask(
  id: number,
  fields: { title?: string; description?: string | null; priority?: Priority }
): void {
  const setClauses: string[] = []
  const params: unknown[] = []

  if (fields.title !== undefined) {
    setClauses.push('title = ?')
    params.push(fields.title)
  }
  if (fields.description !== undefined) {
    setClauses.push('description = ?')
    params.push(fields.description)
  }
  if (fields.priority !== undefined) {
    setClauses.push('priority = ?')
    params.push(fields.priority)
  }

  if (setClauses.length === 0) return

  params.push(id)
  db.prepare(`UPDATE tasks SET ${setClauses.join(', ')} WHERE id = ?`).run(...params)
}

export function deleteTask(id: number): void {
  db.prepare('DELETE FROM tasks WHERE id = ?').run(id)
}
