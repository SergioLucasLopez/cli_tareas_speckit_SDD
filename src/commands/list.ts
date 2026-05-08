import { Command, Option } from 'commander'
import { getAllTasks } from '../db/tasks'
import { printTable } from '../utils/table'

export const listCommand = new Command('list')
  .description('List all tasks')
  .addOption(
    new Option('-s, --status <status>', 'Filter by status')
      .choices(['todo', 'in-progress', 'done'])
  )
  .addOption(
    new Option('-p, --priority <level>', 'Filter by priority')
      .choices(['high', 'medium', 'low'])
  )
  .action((options: { status?: string; priority?: string }) => {
    const tasks = getAllTasks({
      status: options.status,
      priority: options.priority,
    })
    printTable(tasks)
  })
