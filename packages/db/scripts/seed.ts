import { migrate } from 'drizzle-orm/libsql/migrator'

import { db } from '../src/client'
import { repo } from '../src/repository'

async function main() {
  await migrate(db, { migrationsFolder: new URL('../drizzle', import.meta.url).pathname })
  const seeded = await repo.seed()
  console.log(seeded ? `Seeded ${(await repo.list()).length} tasks` : 'Database already populated')
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
