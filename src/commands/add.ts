import { Command, Option } from 'commander'
import { createTask, Priority } from '../db/tasks'
import { exitWithError } from '../utils/errors'

export const addCommand = new Command('add')
  .description('Create a new task')
  .argument('<title>', 'Task title')
  .addOption(
    new Option('-p, --priority <level>', 'Priority level')
      .choices(['high', 'medium', 'low'])
      .default('medium')
  )
  .option('-d, --description <text>', 'Task description')
  .action((title: string, options: { priority: Priority; description?: string }) => {
    const trimmed = title.trim()
    if (!trimmed) exitWithError('Title is required')

    const task = createTask(trimmed, options.priority, options.description)
    console.log(`Task #${task.id} created: "${task.title}"`)
  })
