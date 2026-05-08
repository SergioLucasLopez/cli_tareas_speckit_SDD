import Database from 'better-sqlite3'
import fs from 'fs'
import os from 'os'
import path from 'path'

const dbDir = path.join(os.homedir(), '.task-cli')
const dbPath = path.join(dbDir, 'tasks.db')

fs.mkdirSync(dbDir, { recursive: true })

export const db = new Database(dbPath)

db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    title       TEXT    NOT NULL CHECK(length(trim(title)) > 0),
    description TEXT,
    status      TEXT    NOT NULL DEFAULT 'todo'
                  CHECK(status IN ('todo', 'in-progress', 'done')),
    priority    TEXT    NOT NULL DEFAULT 'medium'
                  CHECK(priority IN ('high', 'medium', 'low')),
    createdAt   TEXT    NOT NULL
                  DEFAULT (strftime('%Y-%m-%dT%H:%M:%S', 'now', 'localtime'))
  )
`)
