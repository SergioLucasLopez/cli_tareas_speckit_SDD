import { Command, Option } from 'commander'
import { getTaskById, updateTask, Priority } from '../db/tasks'
import { exitWithError } from '../utils/errors'

export const updateCommand = new Command('update')
  .description('Update a task\'s title, description, or priority')
  .argument('<id>', 'Task ID')
  .option('-t, --title <text>', 'New title')
  .option('-d, --description <text>', 'New description (use "" to clear)')
  .addOption(
    new Option('-p, --priority <level>', 'New priority')
      .choices(['high', 'medium', 'low'])
  )
  .action((idStr: string, options: { title?: string; description?: string; priority?: Priority }) => {
    const id = parseInt(idStr, 10)
    if (isNaN(id) || id <= 0) exitWithError('ID must be a positive integer')

    const hasTitle = options.title !== undefined
    const hasDescription = options.description !== undefined
    const hasPriority = options.priority !== undefined

    if (!hasTitle && !hasDescription && !hasPriority) {
      console.log('Nothing to update. Specify at least one of: --title, --description, --priority')
      process.exit(0)
    }

    if (hasTitle && options.title!.trim() === '') {
      exitWithError('Title cannot be empty')
    }

    const task = getTaskById(id)
    if (!task) exitWithError(`Task #${id} not found`)

    const fields: { title?: string; description?: string | null; priority?: Priority } = {}
    if (hasTitle) fields.title = options.title!.trim()
    if (hasDescription) fields.description = options.description === '' ? null : options.description!
    if (hasPriority) fields.priority = options.priority!

    updateTask(id, fields)
    console.log(`Task #${id} updated.`)
  })
