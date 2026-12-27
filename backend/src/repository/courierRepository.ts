import { db } from "../drizzle/db.js";
import { bikers, userSessions, users } from "../drizzle/schema.js";
import { eq, and, isNull, ne} from "drizzle-orm";

export const insertCourier = (
    user: { email: string; phoneNumber: string; passwordHash: string },
    profile: { fullname: string; birthdate: string; address: string; parentInfo?: string },
) =>
    db.transaction(async (tx) => {
        const [created] = await tx.insert(users)
            .values({ ...user, role: "biker" })
            .returning({ userId: users.userId });
        if (!created) throw new Error("Failed to create user");

        const [biker] = await tx.insert(bikers)
            .values({ ...profile, userId: created.userId })
            .returning();
        return biker;
    });


export const setCourierActive = (bikerId: string, isActive: boolean) =>
    db.transaction(async (tx) => {
        const [biker] = await tx.update(bikers)
            .set(isActive ? { isActive } : { isActive, availabilityStatus: "offline" })
            .where(and(
                eq(bikers.bikerId, bikerId),
                    // a busy biker still has a delivery
                isActive ? undefined : ne(bikers.availabilityStatus, "busy"),
            ))
            .returning();
    
        if (biker && !isActive) {
            await tx.update(userSessions)
                .set({ revokedAt: new Date(), revokedReason: "deactivated" })
                .where(and(eq(userSessions.userId, biker.userId), isNull(userSessions.revokedAt)));
        }
        return biker;
    });
    
export async function isDeactivatedBiker(userId: string) {
    const [biker] = await db.select({ isActive: bikers.isActive }).from(bikers)
        .where(eq(bikers.userId, userId));
    return biker?.isActive === false;
}