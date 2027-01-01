CREATE TABLE "notification_reads" (
	"user_id" uuid NOT NULL,
	"alert_id" varchar(60) NOT NULL,
	CONSTRAINT "notification_reads_user_id_alert_id_pk" PRIMARY KEY("user_id","alert_id")
);
--> statement-breakpoint
ALTER TABLE "notification_reads" ADD CONSTRAINT "notification_reads_user_id_users_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("user_id") ON DELETE cascade ON UPDATE no action;