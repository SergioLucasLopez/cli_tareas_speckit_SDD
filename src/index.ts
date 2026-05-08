import { Command } from 'commander'
import { exitWithError } from './utils/errors'
import { addCommand } from './commands/add'
import { listCommand } from './commands/list'
import { statusCommand } from './commands/status'
import { updateCommand } from './commands/update'
import { deleteCommand } from './commands/delete'

process.on('uncaughtException', () => {
  exitWithError('Unexpected error. Please try again.')
})

const program = new Command()
  .name('task')
  .description('Personal task manager CLI')
  .version('1.0.0')

program.addCommand(addCommand)
program.addCommand(listCommand)
program.addCommand(statusCommand)
program.addCommand(updateCommand)
program.addCommand(deleteCommand)

program.parse(process.argv)
