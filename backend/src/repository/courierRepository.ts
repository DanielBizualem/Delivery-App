import { db } from "../drizzle/db.js";
import { bikers, userSessions, users } from "../drizzle/schema.js";
import { eq, and, isNull, ne, getTableColumns} from "drizzle-orm";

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


export const findAllBikers = () =>
    db.select({ ...getTableColumns(bikers), email: users.email, phoneNumber: users.phoneNumber })
        .from(bikers)
        .innerJoin(users, eq(users.userId, bikers.userId));

type UserChanges = { email?: string; phoneNumber?: string };
type BikerChanges = { fullname?: string; address?: string; parentInfo?: string };

export const updateBikerById = (bikerId: string, user: UserChanges, profile: BikerChanges) =>
    db.transaction(async (tx) => {
        const [biker] = await tx.select().from(bikers).where(eq(bikers.bikerId, bikerId));
        if (!biker) return null;

        // Drizzle throws if there is nothing to set
        if (Object.values(user).some(Boolean)) {
            await tx.update(users).set(user).where(eq(users.userId, biker.userId));
        }
        if (Object.values(profile).some(Boolean)) {
            await tx.update(bikers).set(profile).where(eq(bikers.bikerId, bikerId));
        }
        return biker.bikerId;
    });