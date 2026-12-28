import { AppError } from "../error/AppError.js";
import * as repo from "../repository/deliveryRepository.js";
import { findAdminId } from "../repository/orderRepository.js";

async function requireBiker(userId: string) {
    const biker = await repo.findActiveBiker(userId);
    if (!biker) throw new AppError(403, "Active bikers only");
    return biker.bikerId;
}

export async function myOrders(userId: string) {
    return repo.findOngoing(await requireBiker(userId));
}

export async function ongoingOrders(userId: string) {
    if (!(await findAdminId(userId))) throw new AppError(403, "Admins only");
    return repo.findOngoing();
}

export async function updateDelivery(userId: string, orderId: string, action: "accept" | "pickUp" | "deliver") {
    const bikerId = await requireBiker(userId);
    const result = await repo[action](orderId, bikerId);
    const order = Array.isArray(result) ? result[0] : result;
    if (!order) throw new AppError(409, "This action isn't allowed for this order");
    return order;
}

export async function deliveryStats(userId: string) {
    const bikerId = await requireBiker(userId);

    const offset = 3 * 60 * 60 * 1000; // Ethiopia, UTC+3
    const day = 24 * 60 * 60 * 1000;
    const now = new Date(Date.now() + offset);
    const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
    const since = (t: number) => repo.countDelivered(bikerId, new Date(t - offset));

    const [last7Days, last30Days, last90Days, thisYear] = await Promise.all([
        since(today - 6 * day),
        since(today - 29 * day),
        since(today - 89 * day),
        since(Date.UTC(now.getUTCFullYear(), 0, 1)),
    ]);
    return { last7Days, last30Days, last90Days, thisYear };
}