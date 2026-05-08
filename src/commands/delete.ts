import { Command } from 'commander'
import fs from 'fs'
import { getTaskById, deleteTask } from '../db/tasks'
import { exitWithError } from '../utils/errors'

function readLineSync(prompt: string): string {
  process.stdout.write(prompt)
  const buf = Buffer.alloc(256)
  const bytesRead = fs.readSync(0, buf, 0, buf.length, null)
  return buf.slice(0, bytesRead).toString().trim()
}

export const deleteCommand = new Command('delete')
  .description('Delete a task')
  .argument('<id>', 'Task ID')
  .option('-f, --force', 'Skip confirmation prompt')
  .action((idStr: string, options: { force?: boolean }) => {
    const id = parseInt(idStr, 10)
    if (isNaN(id) || id <= 0) exitWithError('ID must be a positive integer')

    const task = getTaskById(id)
    if (!task) exitWithError(`Task #${id} not found`)

    if (options.force) {
      deleteTask(id)
      console.log(`Task #${id} deleted.`)
      return
    }

    const answer = readLineSync(`Delete task #${id} "${task.title}"? (y/N): `)
    if (answer.toLowerCase() === 'y') {
      deleteTask(id)
      console.log(`Task #${id} deleted.`)
    } else {
      console.log('Deletion cancelled.')
    }
  })
