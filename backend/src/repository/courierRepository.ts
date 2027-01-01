import { db } from "../drizzle/db.js";
import { bikers, userSessions, users,orders } from "../drizzle/schema.js";
import { eq, and,desc,count, gte, isNull, ne, getTableColumns} from "drizzle-orm";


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


export const findAllBikers = (start: Date) =>
    db.select({
        ...getTableColumns(bikers),
        email: users.email,
        phoneNumber: users.phoneNumber,
        deliveredCount: count(orders.orderId),
    })
        .from(bikers)
        .innerJoin(users, eq(users.userId, bikers.userId))
        // filters stay in the join, so riders with 0 deliveries still show
        .leftJoin(orders, and(
            eq(orders.bikerId, bikers.bikerId),
            eq(orders.orderStatus, "delivered"),
            gte(orders.deliveredAt, start),
        ))
        .groupBy(bikers.bikerId, users.email, users.phoneNumber);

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

export async function findCourier(userId: string) {
    const [biker] = await db.select().from(bikers)
        .where(and(eq(bikers.userId, userId), eq(bikers.isActive, true)));
    return biker;
}
    
export async function updateAvailability(bikerId: string, status: "available" | "offline") {
    const [updated] = await db.update(bikers)
        .set({ availabilityStatus: status })
        .where(and(eq(bikers.bikerId, bikerId), ne(bikers.availabilityStatus, "busy")))
        .returning({ status: bikers.availabilityStatus });
    return updated;
}
    
export const findDeliveries = (bikerId: string, start: Date) =>
    db.select().from(orders)
        .where(and(
            eq(orders.bikerId, bikerId),
            eq(orders.orderStatus, "delivered"),
            gte(orders.deliveredAt, start),
        ))
        .orderBy(desc(orders.deliveredAt));