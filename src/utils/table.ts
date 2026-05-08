import { Task } from '../db/tasks'

const W = { id: 5, title: 32, status: 13, priority: 10, created: 17 }
const TOTAL = W.id + W.title + W.status + W.priority + W.created

function col(s: string, width: number): string {
  if (s.length > width) return s.slice(0, width - 1) + '…'
  return s.padEnd(width)
}

function formatDate(createdAt: string): string {
  return createdAt.slice(0, 16).replace('T', ' ')
}

export function printTable(tasks: Task[]): void {
  if (tasks.length === 0) {
    console.log('No tasks found.')
    return
  }

  console.log(
    col('ID', W.id) +
    col('Title', W.title) +
    col('Status', W.status) +
    col('Priority', W.priority) +
    col('Created', W.created)
  )
  console.log('─'.repeat(TOTAL))

  for (const task of tasks) {
    console.log(
      col(String(task.id), W.id) +
      col(task.title, W.title) +
      col(task.status, W.status) +
      col(task.priority, W.priority) +
      col(formatDate(task.createdAt), W.created)
    )
  }
}
