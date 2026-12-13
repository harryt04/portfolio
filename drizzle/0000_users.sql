CREATE TABLE "users" (
	"id" uuid PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"joined" timestamp with time zone DEFAULT now() NOT NULL,
	"status" text DEFAULT 'emailOnly' NOT NULL,
	"uses_apps" text[] DEFAULT '{}' NOT NULL,
	"first_name" text,
	"last_name" text,
	"source" text,
	"marketing_notes" text,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE INDEX "users_source_idx" ON "users" USING btree ("source");--> statement-breakpoint
CREATE INDEX "users_first_name_idx" ON "users" USING btree ("first_name");--> statement-breakpoint
CREATE INDEX "users_last_name_idx" ON "users" USING btree ("last_name");--> statement-breakpoint
CREATE INDEX "users_status_idx" ON "users" USING btree ("status");