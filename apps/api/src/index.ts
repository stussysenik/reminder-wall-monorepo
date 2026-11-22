import { repo } from '@wall/db'

import { createApp } from './app'

export { createApp, type AddTaskInput, type ApiRepo, type WallApi } from './app'

// One contract, two hosts: Next.js mounts this via @hono/vercel,
// apps/expo fetches it from the standalone @hono/node-server.
export const app = createApp(repo)
