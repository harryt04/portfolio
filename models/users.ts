import { index, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'

export const ALLOWED_APPS = [
  'voicebridge',
  'tokei',
  'sky-survey',
  'pantryiq',
] as const
export type HST_Apps = (typeof ALLOWED_APPS)[number]

export const users = pgTable(
  'users',
  {
    id: uuid('id').primaryKey(),
    email: text('email').notNull().unique(),
    joined: timestamp('joined', { withTimezone: true }).notNull().defaultNow(),
    status: text('status').notNull().default('emailOnly'),
    usesApps: text('uses_apps')
      .array()
      .$type<HST_Apps[]>()
      .notNull()
      .default([]),
    firstName: text('first_name'),
    lastName: text('last_name'),
    source: text('source'),
    marketingNotes: text('marketing_notes'),
  },
  (user) => [
    index('users_source_idx').on(user.source),
    index('users_first_name_idx').on(user.firstName),
    index('users_last_name_idx').on(user.lastName),
    index('users_status_idx').on(user.status),
  ],
)
