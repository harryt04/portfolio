import { sql } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
import { ALLOWED_APPS, users } from '@/models/users'

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  if (typeof body?.email !== 'string' || !body.email) {
    return NextResponse.json({ error: 'Email is required' }, { status: 400 })
  }

  const usesApps = Array.isArray(body.usesApps)
    ? ALLOWED_APPS.filter((app) => body.usesApps.includes(app)).sort()
    : []
  const id = crypto.randomUUID()

  try {
    // PostgreSQL locks the conflicting row before merging concurrent registrations.
    const [user] = await getDb()
      .insert(users)
      .values({
        id,
        email: body.email,
        status: body.status || undefined,
        firstName: body.firstName || undefined,
        lastName: body.lastName || undefined,
        source: body.source || undefined,
        marketingNotes: body.marketingNotes || undefined,
        usesApps,
      })
      .onConflictDoUpdate({
        target: users.email,
        set: {
          usesApps: sql`array(select distinct app from unnest(${users.usesApps} || excluded.uses_apps) as app order by app)`,
        },
        setWhere: sql`not (${users.usesApps} @> excluded.uses_apps)`,
      })
      .returning({ id: users.id, usesApps: users.usesApps })

    if (!user) {
      return NextResponse.json({
        message: 'User already exists',
        operation: 'none',
      })
    }

    const created = user.id === id
    const apps = user.usesApps.length
      ? ` They're using ${user.usesApps.join(', ')}.`
      : ''
    await alertDiscord(
      `${created ? 'Added new' : 'Updated'} user ${body.email}.${apps}`,
    )

    if (created) {
      return NextResponse.json(
        {
          message: 'User created successfully',
          userId: id,
          operation: 'created',
        },
        { status: 201 },
      )
    }
    return NextResponse.json({
      message: 'User updated with new usesApps',
      operation: 'updated',
    })
  } catch {
    return NextResponse.json(
      { error: 'Failed to create/update user' },
      { status: 500 },
    )
  }
}

async function alertDiscord(content: string) {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL
  if (!webhookUrl) return
  await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content, allowed_mentions: { parse: [] } }),
  }).catch(() => console.error('Failed to send Discord alert'))
}
