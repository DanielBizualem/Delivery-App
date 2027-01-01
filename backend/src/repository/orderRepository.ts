import { and, desc, eq, getTableColumns, gte, inArray, notInArray, or } from "drizzle-orm";
import { db } from "../drizzle/db.js";
import { bikers, customers, orders, payments, pricingSettings, systemAdmins } from "../drizzle/schema.js";
import { AppError } from "../error/AppError.js";

export async function findCustomerId(userId: string) {
    const [c] = await db.select({ id: customers.customerId }).from(customers)
        .where(eq(customers.userId, userId));
    return c?.id;
}

export async function findAdminId(userId: string) {
    const [a] = await db.select({ id: systemAdmins.adminId }).from(systemAdmins)
        .where(eq(systemAdmins.userId, userId));
    return a?.id;
}

export async function findActivePricing() {
    const [p] = await db.select().from(pricingSettings)
        .where(eq(pricingSettings.isActive, true));
    return p;
}

export async function insertOrder(data: typeof orders.$inferInsert) {
    const [order] = await db.insert(orders).values(data).returning();
    return order;
}

export const findOrders = (customerId: string, start: Date) =>
    db.select({ ...getTableColumns(orders), paymentStatus: payments.paymentStatus })
        .from(orders)
        .leftJoin(payments, eq(payments.orderId, orders.orderId))
        .where(and(
            eq(orders.customerId, customerId),
            // unfinished orders always show, however old
            or(
                gte(orders.createdAt, start),
                inArray(orders.orderStatus, ["pending", "assigned", "picked_up"]),
            ),
        ))
        .orderBy(desc(orders.createdAt));

export async function findOrder(orderId: string, customerId: string) {
    const [order] = await db
        .select({ ...getTableColumns(orders), paymentStatus: payments.paymentStatus })
        .from(orders)
        .leftJoin(payments, eq(payments.orderId, orders.orderId))
        .where(and(eq(orders.orderId, orderId), eq(orders.customerId, customerId)));
    return order;
}

export const findPendingOrders = () =>
    db.select({
        ...getTableColumns(orders),
        paymentStatus: payments.paymentStatus,
        receiptUrl: payments.receiptUrl,
        paidAmount: payments.amount,
    })
        .from(orders)
        .leftJoin(payments, eq(payments.orderId, orders.orderId))
        .where(eq(orders.orderStatus, "pending"))
        .orderBy(desc(orders.createdAt));

export const setQuote = (
    orderId: string,
    data: { adminId: string; weightKg: string; distanceKm: string; deliveryFee: string },
) =>
    db.update(orders).set(data)
        .where(and(
            eq(orders.orderId, orderId),
            eq(orders.orderStatus, "pending"),
            notInArray(orders.orderId, db.select({ id: payments.orderId }).from(payments)),
        ))
        .returning();

export const submitPayment = (orderId: string, amount: string, receiptUrl: string) =>
    db.insert(payments).values({ orderId, amount, receiptUrl })
        .onConflictDoUpdate({
            target: payments.orderId,
            set: { receiptUrl, paymentStatus: "pending" },
            setWhere: eq(payments.paymentStatus, "rejected"),
        })
        .returning();
    
export const savePricing = (data: { adminId: string; pricePerKm: string; pricePerKg: string }) =>
        db.transaction(async (tx) => {
            await tx.update(pricingSettings).set({ isActive: false })
                .where(eq(pricingSettings.isActive, true));
            const [pricing] = await tx.insert(pricingSettings)
                .values({ ...data, isActive: true })
                .returning();
            return pricing;
        });
        
export async function findOrderById(orderId: string) {
    const [order] = await db.select().from(orders).where(eq(orders.orderId, orderId));
    return order;
}

export const reviewPayment = (orderId: string, approved: boolean) =>
    db.transaction(async (tx) => {
        const [payment] = await tx.update(payments)
            .set({ paymentStatus: approved ? "paid" : "rejected", paidAt: approved ? new Date() : null })
            .where(and(eq(payments.orderId, orderId), eq(payments.paymentStatus, "pending")))
            .returning();
        if (payment && approved) {
            await tx.update(orders).set({ isVerified: true }).where(eq(orders.orderId, orderId));
        }
        return payment;
    });

export const assignBiker = (orderId: string, bikerId: string) =>
    db.transaction(async (tx) => {
        const [biker] = await tx.update(bikers).set({ availabilityStatus: "busy" })
            .where(and(eq(bikers.bikerId, bikerId),eq(bikers.isActive, true), eq(bikers.availabilityStatus, "available")))
            .returning();
        if (!biker) throw new AppError(409, "Biker is not available");

        const [order] = await tx.update(orders).set({ bikerId, orderStatus: "assigned" })
            .where(and(
                eq(orders.orderId, orderId),
                eq(orders.orderStatus, "pending"),
                eq(orders.isVerified, true),
            ))
            .returning();
        if (!order) throw new AppError(409, "Order is not paid or not pending");
        return order;
    });

export const findDeliveredOrders = () =>
    db.select({
        orderId: orders.orderId,
        recipientFullname: orders.recipientFullname,
        pickupAddress: orders.pickupAddress,
        dropoffAddress: orders.dropoffAddress,
        orderStatus: orders.orderStatus,
        deliveredAt: orders.deliveredAt,
    })
        .from(orders)
        .where(eq(orders.orderStatus, "delivered"))
        .orderBy(desc(orders.deliveredAt));
