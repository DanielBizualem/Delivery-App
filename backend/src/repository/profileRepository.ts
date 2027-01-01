import { and, eq, gt, isNull, ne } from "drizzle-orm";
import { db } from "../drizzle/db.js";
import { bikers, customers, systemAdmins, users, userSessions } from "../drizzle/schema.js"; // adjust

export type Role = "customer" | "admin" | "biker";

export async function findUser(userId: string) {
    const [user] = await db.select().from(users).where(eq(users.userId, userId));
    return user;
}

export async function findPhoto(userId: string, role: Role) {
    const [row] =
        role === "admin" ? await db.select({ photo: systemAdmins.photo }).from(systemAdmins).where(eq(systemAdmins.userId, userId))
        : role === "biker" ? await db.select({ photo: bikers.profilePhoto }).from(bikers).where(eq(bikers.userId, userId))
        : await db.select({ photo: customers.profilePhoto }).from(customers).where(eq(customers.userId, userId));
    return row?.photo;
}

export async function updatePhoto(userId: string, role: Role, url: string) {
    if (role === "admin") await db.update(systemAdmins).set({ photo: url }).where(eq(systemAdmins.userId, userId));
    else if (role === "biker") await db.update(bikers).set({ profilePhoto: url }).where(eq(bikers.userId, userId));
    else await db.update(customers).set({ profilePhoto: url }).where(eq(customers.userId, userId));
}

type Changes = { email: string; phoneNumber: string; passwordHash?: string };

export const updateAccount = (userId: string, sessionId: string, changes: Changes) =>
    db.transaction(async (tx) => {
        await tx.update(users).set(changes).where(eq(users.userId, userId));
        if (!changes.passwordHash) return;
        await tx.update(bikers).set({ mustChangePassword: false }).where(eq(bikers.userId, userId));
        await tx.update(userSessions)
            .set({ revokedAt: new Date(), revokedReason: "password_change" })
            .where(and(eq(userSessions.userId, userId), ne(userSessions.sessionId, sessionId), isNull(userSessions.revokedAt)));
    });

export const findActiveSessions = (userId: string) =>
    db.select({
        sessionId: userSessions.sessionId, deviceName: userSessions.deviceName,
        ipAddress: userSessions.ipAddress, lastUsedAt: userSessions.lastUsedAt,
    }).from(userSessions).where(and(
        eq(userSessions.userId, userId),
        isNull(userSessions.revokedAt),
        gt(userSessions.expiresAt, new Date()),
    ));

export const revokeSession = (userId: string, sessionId: string) =>
    db.update(userSessions)
        .set({ revokedAt: new Date(), revokedReason: "logout_device" })
        .where(and(eq(userSessions.userId, userId), eq(userSessions.sessionId, sessionId), isNull(userSessions.revokedAt)))
        .returning({ sessionId: userSessions.sessionId });