import { AppError } from "../error/AppError.js";
import * as repo from "../repository/orderRepository.js";

const TEXT = ["recipientFullname", "contactPhone", "pickupAddress", "dropoffAddress", "itemDescription"];

export async function getCustomerId(userId: string) {
    const id = await repo.findCustomerId(userId);
    if (!id) throw new AppError(403, "Customers only");
    return id;
}

async function requireAdmin(userId: string) {
    const id = await repo.findAdminId(userId);
    if (!id) throw new AppError(403, "Admins only");
    return id;
}

export async function placeOrder(userId: string, body: any) {
    const weight = body?.weightKg;
    if (!TEXT.every((k) => typeof body?.[k] === "string" && body[k].trim())
        || (weight != null && !(typeof weight === "number" && weight > 0 && weight < 10000))) {
        throw new AppError(400, "Missing or invalid order fields");
    }

    return repo.insertOrder({
        customerId: await getCustomerId(userId),
        recipientFullname: body.recipientFullname.trim(),
        contactPhone: body.contactPhone.trim(),
        pickupAddress: body.pickupAddress.trim(),
        dropoffAddress: body.dropoffAddress.trim(),
        itemDescription: body.itemDescription.trim(),
        weightKg: weight?.toFixed(2),
    });
}

export async function listPendingOrders(userId: string) {
    await requireAdmin(userId);
    return repo.findPendingOrders();
}

export async function quoteOrder(userId: string, orderId: string, km: unknown, kg?: unknown) {
    const adminId = await requireAdmin(userId);
    const order = await repo.findOrderById(orderId);
    if (!order) throw new AppError(404, "Order not found");

    // the admin can correct the customer's weight
    const weight = kg ?? (order.weightKg === null ? undefined : Number(order.weightKg));
    if (typeof km !== "number" || !(km > 0 && km < 10000)
        || typeof weight !== "number" || !(weight > 0 && weight < 10000)) {
        throw new AppError(400, "Valid distance and weight are required");
    }

    const pricing = await repo.findActivePricing();
    if (!pricing) throw new AppError(500, "Pricing is not configured");

    const fee = km * Number(pricing.pricePerKm) + weight * Number(pricing.pricePerKg);
    const [quoted] = await repo.setQuote(orderId, {
        adminId,
        weightKg: weight.toFixed(2),
        distanceKm: km.toFixed(2),
        deliveryFee: fee.toFixed(2),
    });
    if (!quoted) throw new AppError(409, "This order can't be priced");
    return quoted;
}

export async function payOrder(userId: string, orderId: string, receiptUrl: unknown) {
    const order = await repo.findOrder(orderId, await getCustomerId(userId));
    if (!order) throw new AppError(404, "Order not found");
    if (!order.deliveryFee || order.orderStatus !== "pending") {
        throw new AppError(409, "Order is not awaiting payment");
    }
    if (typeof receiptUrl !== "string" || !receiptUrl.startsWith("https://")) {
        throw new AppError(400, "A receipt URL is required");
    }

    const [payment] = await repo.submitPayment(orderId, order.deliveryFee, receiptUrl);
    if (!payment) throw new AppError(409, "Payment already submitted");
    return payment;
}

export async function verifyPayment(userId: string, orderId: string, approved: unknown) {
    await requireAdmin(userId);
    if (typeof approved !== "boolean") throw new AppError(400, "approved must be true or false");
    const payment = await repo.reviewPayment(orderId, approved);
    if (!payment) throw new AppError(409, "No pending payment");
    return payment;
}

export async function assignOrder(userId: string, orderId: string, bikerId: unknown) {
    await requireAdmin(userId);
    if (typeof bikerId !== "string") throw new AppError(400, "bikerId is required");
    return repo.assignBiker(orderId, bikerId);
}

export async function updatePricing(userId: string, perKm: unknown, perKg: unknown) {
    const adminId = await requireAdmin(userId);
    if (typeof perKm !== "number" || !(perKm > 0 && perKm < 100000)
        || typeof perKg !== "number" || !(perKg >= 0 && perKg < 100000)) {
        throw new AppError(400, "Invalid prices");
    }
    return repo.savePricing({ adminId, pricePerKm: perKm.toFixed(2), pricePerKg: perKg.toFixed(2) });
}

export async function getPricing(userId: string) {
    await requireAdmin(userId);
    return (await repo.findActivePricing()) ?? null;
}

