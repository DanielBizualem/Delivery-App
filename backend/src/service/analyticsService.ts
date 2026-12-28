import { AppError } from "../error/AppError.js";
import { getStats } from "../repository/analyticsRepository.js";
import { findAdminId } from "../repository/orderRepository.js";

const OFFSET = 3 * 60 * 60 * 1000; // Ethiopia is UTC+3
const DAY = 24 * 60 * 60 * 1000;
const DAYS: Record<string, number> = { "7d": 7, "30d": 30, "90d": 90 };

export async function getAnalytics(userId: string, range: unknown = "30d") {
    if (!(await findAdminId(userId))) throw new AppError(403, "Admins only");
    if (typeof range !== "string" || !["7d", "30d", "90d", "year"].includes(range)) {
        throw new AppError(400, "range must be 7d, 30d, 90d or year");
    }

    const now = new Date(Date.now() + OFFSET);
    const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
    const first = range === "year"
        ? Date.UTC(now.getUTCFullYear(), 0, 1)
        : today - (DAYS[range]! - 1) * DAY;

    const s = await getStats(new Date(first - OFFSET));
    const byRole = (rows: typeof s.userCounts, role: string) =>
        rows.find((r) => r.role === role)?.total ?? 0;

    // include days with no orders, so charts have no gaps
    const dailyOrders = [];
    for (let t = first; t <= today; t += DAY) {
        const date = new Date(t).toISOString().slice(0, 10);
        dailyOrders.push({ date, total: s.dailyOrders.find((d) => d.date === date)?.total ?? 0 });
    }

    return {
        range,
        customers: { total: byRole(s.userCounts, "customer"), new: byRole(s.newUsers, "customer") },
        bikers: {
            total: byRole(s.userCounts, "biker"),
            new: byRole(s.newUsers, "biker"),
            breakdown: s.bikerCounts,
        },
        orders: {
            total: s.ordersByStatus.reduce((n, r) => n + r.total, 0),
            byStatus: s.ordersByStatus,
            daily: dailyOrders,
        },
        revenue: Number(s.revenue[0]?.total ?? 0),
        pendingPayments: s.pending[0]?.total ?? 0,
        topBikers: s.topBikers,
    };
}