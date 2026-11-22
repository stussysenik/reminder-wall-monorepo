import { existsSync, mkdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'

import { createClient } from '@libsql/client'
import { drizzle, type LibSQLDatabase } from 'drizzle-orm/libsql'

export type WallDatabase = LibSQLDatabase

function findWorkspaceRoot(start: string): string {
  let dir = resolve(start)
  while (true) {
    if (existsSync(join(dir, 'pnpm-workspace.yaml'))) return dir
    const parent = dirname(dir)
    if (parent === dir) return start
    dir = parent
  }
}

export function databaseUrl(): string {
  const remote = process.env.TURSO_DATABASE_URL ?? process.env.WALL_DATABASE_URL
  if (remote) return remote

  const file = join(findWorkspaceRoot(process.cwd()), 'data', 'wall.db')
  mkdirSync(dirname(file), { recursive: true })
  return `file:${file}`
}

const client = createClient({
  url: databaseUrl(),
  authToken: process.env.TURSO_AUTH_TOKEN,
})

// Server-only by convention: client bundles import @wall/db/domain instead of this entry.
export const db = drizzle(client)
