import { and, count, eq, gte, inArray, isNotNull, isNull } from "drizzle-orm";
import { db } from "../drizzle/db.js";
import { bikers, orders } from "../drizzle/schema.js";

export async function findActiveBiker(userId: string) {
    const [biker] = await db.select().from(bikers)
        .where(and(eq(bikers.userId, userId), eq(bikers.isActive, true)));
    return biker;
}

// assigned or on the way; without bikerId, returns all (for admin)
export const findOngoing = (bikerId?: string) =>
    db.select().from(orders).where(and(
        inArray(orders.orderStatus, ["assigned", "picked_up"]),
        bikerId ? eq(orders.bikerId, bikerId) : undefined,
    ));

const mine = (orderId: string, bikerId: string) =>
    and(eq(orders.orderId, orderId), eq(orders.bikerId, bikerId));

export const accept = (orderId: string, bikerId: string) =>
    db.update(orders).set({ acceptedAt: new Date() })
        .where(and(mine(orderId, bikerId), eq(orders.orderStatus, "assigned"), isNull(orders.acceptedAt)))
        .returning();

export const pickUp = (orderId: string, bikerId: string) =>
    db.update(orders).set({ orderStatus: "picked_up" })
        .where(and(mine(orderId, bikerId), eq(orders.orderStatus, "assigned"), isNotNull(orders.acceptedAt)))
        .returning();

export const deliver = (orderId: string, bikerId: string) =>
    db.transaction(async (tx) => {
        const [order] = await tx.update(orders)
            .set({ orderStatus: "delivered", deliveredAt: new Date() })
            .where(and(mine(orderId, bikerId), eq(orders.orderStatus, "picked_up")))
            .returning();
        if (order) {
            await tx.update(bikers).set({ availabilityStatus: "available" })
                .where(eq(bikers.bikerId, bikerId));
        }
        return order;
    });

export async function countDelivered(bikerId: string, start: Date) {
    const [row] = await db.select({ total: count() }).from(orders).where(and(
        eq(orders.bikerId, bikerId),
        eq(orders.orderStatus, "delivered"),
        gte(orders.deliveredAt, start),
    ));
    return row?.total ?? 0;
}