import { and, count, desc, eq, gte, sql, sum } from "drizzle-orm";
import { db } from "../drizzle/db.js";
import { bikers, orders, payments, users } from "../drizzle/schema.js";

export async function getStats(start: Date) {
    const inRange = gte(orders.createdAt, start);

    const [userCounts, bikerCounts, newUsers, ordersByStatus, revenue, pending, dailyOrders, topBikers] =
        await Promise.all([
            db.select({ role: users.role, total: count() }).from(users).groupBy(users.role),
            db.select({ isActive: bikers.isActive, availability: bikers.availabilityStatus, total: count() })
                .from(bikers).groupBy(bikers.isActive, bikers.availabilityStatus),
            db.select({ role: users.role, total: count() }).from(users)
                .where(gte(users.createdAt, start)).groupBy(users.role),
            db.select({ status: orders.orderStatus, total: count() }).from(orders)
                .where(inRange).groupBy(orders.orderStatus),
            db.select({ total: sum(payments.amount) }).from(payments)
                .where(and(eq(payments.paymentStatus, "paid"), gte(payments.paidAt, start))),
            db.select({ total: count() }).from(payments)
                .where(eq(payments.paymentStatus, "pending")),
            db.select({
                date: sql<string>`to_char(${orders.createdAt} AT TIME ZONE 'Africa/Addis_Ababa', 'YYYY-MM-DD')`,
                total: count(),
            }).from(orders).where(inRange).groupBy(sql`1`),
            db.select({ bikerId: bikers.bikerId, fullname: bikers.fullname, delivered: count() })
                .from(orders)
                .innerJoin(bikers, eq(orders.bikerId, bikers.bikerId))
                .where(and(inRange, eq(orders.orderStatus, "delivered")))
                .groupBy(bikers.bikerId, bikers.fullname)
                .orderBy(desc(count()))
                .limit(5),
        ]);

    return { userCounts, bikerCounts, newUsers, ordersByStatus, revenue, pending, dailyOrders, topBikers };
}