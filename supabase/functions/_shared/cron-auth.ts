import { createHash, timingSafeEqual } from 'node:crypto'

export function authenticateCronRequest(request: Request): Response | null {
  const secret = Deno.env.get('CRON_SECRET')

  if (!secret) {
    return new Response('Server configuration error', { status: 500 })
  }

  const match = /^Bearer ([^\s,]+)$/.exec(
    request.headers.get('authorization') ?? '',
  )
  const token = match?.[1]
  if (!token) {
    return new Response('Unauthorized', { status: 401 })
  }

  const digest = (value: string) =>
    createHash('sha256').update(value, 'utf8').digest()
  const providedDigest = digest(token)
  if (!timingSafeEqual(providedDigest, digest(secret))) {
    return new Response('Unauthorized', { status: 401 })
  }

  return null
}
