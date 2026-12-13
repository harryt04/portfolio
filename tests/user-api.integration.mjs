import assert from 'node:assert/strict'
import test from 'node:test'
import postgres from 'postgres'

const port = process.env.PORT || 3000
async function register(body, status = 200) {
  const response = await fetch(`http://127.0.0.1:${port}/api/user`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  assert.equal(response.status, status)
  return response.json()
}

test('registration preserves the first profile and merges concurrent app updates', async (t) => {
  const sql = postgres(process.env.DATABASE_URL)
  t.after(() => sql.end())
  const email = `${crypto.randomUUID()}@example.invalid`
  assert.equal((await register({}, 400)).error, 'Email is required')
  const created = await register(
    {
      email,
      firstName: 'Test',
      usesApps: ['unknown', 'tokei', 'tokei'],
    },
    201,
  )
  assert.equal(created.operation, 'created')
  const updates = await Promise.all(
    ['voicebridge', 'sky-survey', 'voicebridge'].map((app) =>
      register({ email, firstName: 'Ignored', usesApps: [app] }),
    ),
  )
  assert.deepEqual(updates.map((r) => r.operation).sort(), [
    'none',
    'updated',
    'updated',
  ])
  assert.equal((await register({ email })).operation, 'none')
  const rows =
    await sql`select id, first_name, status, uses_apps from users where email = ${email}`
  assert.deepEqual(
    [...rows],
    [
      {
        id: created.userId,
        first_name: 'Test',
        status: 'emailOnly',
        uses_apps: ['sky-survey', 'tokei', 'voicebridge'],
      },
    ],
  )
})
