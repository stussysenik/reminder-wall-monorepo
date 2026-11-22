import { handle } from '@hono/vercel'
import { createApp } from '@wall/api/app'
import { repo } from '@wall/db'

const app = createApp(repo, '/api')

export const runtime = 'nodejs'

export const GET = handle(app)
export const POST = handle(app)
export const PATCH = handle(app)
