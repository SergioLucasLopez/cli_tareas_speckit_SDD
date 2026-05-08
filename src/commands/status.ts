import { Command } from 'commander'
import { getTaskById, updateTaskStatus, Status, VALID_TRANSITIONS } from '../db/tasks'
import { exitWithError } from '../utils/errors'

const VALID_STATUSES: Status[] = ['todo', 'in-progress', 'done']

export const statusCommand = new Command('status')
  .description('Change the status of a task')
  .argument('<id>', 'Task ID')
  .argument('<newStatus>', 'New status: todo | in-progress | done')
  .action((idStr: string, newStatus: string) => {
    const id = parseInt(idStr, 10)
    if (isNaN(id) || id <= 0) exitWithError('ID must be a positive integer')

    if (!VALID_STATUSES.includes(newStatus as Status)) {
      exitWithError(`Invalid status "${newStatus}". Use: todo, in-progress, done`)
    }

    const task = getTaskById(id)
    if (!task) exitWithError(`Task #${id} not found`)

    const oldStatus = task.status
    const error = updateTaskStatus(id, newStatus as Status)
    if (error) exitWithError(error)

    console.log(`Task #${id} status updated: ${oldStatus} → ${newStatus}`)
  })

export { VALID_TRANSITIONS }
