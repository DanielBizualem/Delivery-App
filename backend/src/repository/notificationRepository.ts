import { eq } from "drizzle-orm";
import { notificationReads } from "../drizzle/schema.js";
import { db } from "../drizzle/db.js";


export const findReadAlerts = (userId: string) =>
    db.select({ alertId: notificationReads.alertId }).from(notificationReads)
        .where(eq(notificationReads.userId, userId));

export const insertReadAlerts = (userId: string, ids: string[]) =>
    db.insert(notificationReads)
        .values(ids.map((alertId) => ({ userId, alertId })))
        .onConflictDoNothing();