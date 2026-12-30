import { and, eq, gt, isNull } from "drizzle-orm";
import { db } from "../drizzle/db.js";
import { passwordResets, users, userSessions } from "../drizzle/schema.js";

export const saveReset = (userId: string, tokenHash: string, expiresAt: Date) =>
    db.transaction(async (tx) => {
        await tx.delete(passwordResets).where(eq(passwordResets.userId, userId)); // old links stop working
        await tx.insert(passwordResets).values({ userId, tokenHash, expiresAt });
    });

export const applyReset = (tokenHash: string, passwordHash: string) =>
    db.transaction(async (tx) => {
        const [reset] = await tx.update(passwordResets).set({ usedAt: new Date() })
            .where(and(
                eq(passwordResets.tokenHash, tokenHash),
                isNull(passwordResets.usedAt),
                gt(passwordResets.expiresAt, new Date()),
            ))
            .returning({ userId: passwordResets.userId });
        if (!reset) return false;

        await tx.update(users).set({ passwordHash }).where(eq(users.userId, reset.userId));
        await tx.update(userSessions).set({ revokedAt: new Date(), revokedReason: "password_reset" })
            .where(and(eq(userSessions.userId, reset.userId), isNull(userSessions.revokedAt)));
        return true;
    });