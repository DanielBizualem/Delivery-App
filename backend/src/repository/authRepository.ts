import { eq, and, isNull } from "drizzle-orm";
import { db } from "../drizzle/db.js";
import { customers, userSessions, users } from "../drizzle/schema.js";

export type User = typeof users.$inferSelect;
export type SafeUser = Omit<User, "passwordHash">;

// returns the full row, because login needs passwordHash
export async function findUserByEmail(email: string): Promise<User | null> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user ?? null;
}

export async function findUserById(userId: string): Promise<User | null> {
    const [user] = await db.select().from(users).where(eq(users.userId, userId));
    return user ?? null;
}

export async function createCustomer(
    fullname: string,
    email: string,
    phoneNumber: string,
    passwordHash: string,
): Promise<SafeUser> {
    return db.transaction(async (tx) => {
        const [user] = await tx
            .insert(users)
            .values({ email, phoneNumber, passwordHash })
            .returning({
                userId: users.userId,
                email: users.email,
                phoneNumber: users.phoneNumber,
                role: users.role,
            });

        if (!user) throw new Error("Failed to create user");

        await tx.insert(customers).values({ userId: user.userId, fullname });

        return user;
    });
}
export async function revokeSessionByHash(hash: string) {
    await db
        .update(userSessions)
        .set({ revokedAt: new Date(), revokedReason: "logout" })
        .where(and(
            eq(userSessions.refreshTokenHash, hash),
            isNull(userSessions.revokedAt),
        ));
}