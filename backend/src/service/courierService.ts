import crypto from "crypto";
import bcrypt from "bcryptjs";
import { AppError } from "../error/AppError.js";
import { findAllBikers, findCourier, findDeliveries, insertCourier, setCourierActive, updateAvailability, updateBikerById } from "../repository/courierRepository.js";
import { findAdminId } from "../repository/orderRepository.js";

export async function registerCourier(adminUserId: string, body: any) {
    if (!(await findAdminId(adminUserId))) throw new AppError(403, "Admins only");

    const required = ["fullname", "email", "phoneNumber", "birthdate", "address"];
    if (!required.every((k) => typeof body?.[k] === "string" && body[k].trim())) {
        throw new AppError(400, "Missing required fields");
    }

    const birth = new Date(body.birthdate);
    const latest = new Date();
    latest.setFullYear(latest.getFullYear() - 18);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(body.birthdate) || !(birth <= latest)) {
        throw new AppError(400, "Use YYYY-MM-DD; biker must be 18 or older");
    }

    const temporaryPassword = crypto.randomBytes(9).toString("base64url");

    try {
        const biker = await insertCourier(
            {
                email: body.email.toLowerCase().trim(),
                phoneNumber: body.phoneNumber.trim(),
                passwordHash: await bcrypt.hash(temporaryPassword, 10),
            },
            {
                fullname: body.fullname.trim(),
                birthdate: body.birthdate,
                address: body.address.trim(),
                parentInfo: typeof body.parentInfo === "string" ? body.parentInfo.trim() : undefined,
            },
        );
        return { biker, temporaryPassword };
    } catch (err) {
        const e = err as { code?: string; cause?: { code?: string } };
        if (e.code === "23505" || e.cause?.code === "23505") {
            throw new AppError(409, "Email or phone number already exists");
        }
        throw err;
    }
}

export async function changeCourierStatus(adminUserId: string, bikerId: string, isActive: unknown) {
    if (!(await findAdminId(adminUserId))) throw new AppError(403, "Admins only");
    if (typeof isActive !== "boolean") throw new AppError(400, "isActive must be true or false");

    const biker = await setCourierActive(bikerId, isActive);
    if (!biker) throw new AppError(409, "Biker not found or still on a delivery");
    return biker;
}

async function requireAdmin(userId: string) {
    if (!(await findAdminId(userId))) throw new AppError(403, "Admins only");
}

function rangeStart(range: unknown) {
    const now = new Date();
    if (range === "year") return new Date(now.getFullYear(), 0, 1);
    const days = range === "7d" ? 7 : range === "90d" ? 90 : 30; // default 30
    return new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
}

export async function getRiders(userId: string, range: unknown) {
    await requireAdmin(userId);
    return findAllBikers(rangeStart(range));
}

export async function updateRider(userId: string, bikerId: string, body: any) {
    await requireAdmin(userId);

    const text = (key: string) => {
        const value = body?.[key];
        if (value === undefined) return undefined; // not being changed
        if (typeof value !== "string" || !value.trim()) throw new AppError(400, `Invalid ${key}`);
        return value.trim();
    };

    const user = { email: text("email")?.toLowerCase(), phoneNumber: text("phoneNumber") };
    const profile = { fullname: text("fullname"), address: text("address"), parentInfo: text("parentInfo") };

    if (![...Object.values(user), ...Object.values(profile)].some(Boolean)) {
        throw new AppError(400, "Nothing to update");
    }

    try {
        if (!(await updateBikerById(bikerId, user, profile))) throw new AppError(404, "Rider not found");
        return { success: true };
    } catch (err) {
        const e = err as { code?: string; cause?: { code?: string } };
        if ((e.cause?.code ?? e.code) === "23505") {
            throw new AppError(409, "Email or phone number already exists");
        }
        throw err;
    }
}

async function requireCourier(userId: string) {
    const courier = await findCourier(userId);
    if (!courier) throw new AppError(403, "Active riders only");
    return courier;
}

export async function getAvailability(userId: string) {
    return { status: (await requireCourier(userId)).availabilityStatus };
}

export async function setAvailability(userId: string, status: unknown) {
    if (status !== "available" && status !== "offline") {
        throw new AppError(400, "status must be available or offline");
    }
    const { bikerId } = await requireCourier(userId);
    const updated = await updateAvailability(bikerId, status);
    if (!updated) throw new AppError(409, "You can't change this during a delivery");
    return updated;
}

export async function deliveryHistory(userId: string, range: unknown = "30d") {
    const days: Record<string, number> = { "7d": 7, "30d": 30, "90d": 90 };
    if (typeof range !== "string" || !["7d", "30d", "90d", "year"].includes(range)) {
        throw new AppError(400, "range must be 7d, 30d, 90d or year");
    }
    const { bikerId } = await requireCourier(userId);

    const offset = 3 * 60 * 60 * 1000; // Ethiopia, UTC+3
    const now = new Date(Date.now() + offset);
    const first = range === "year"
        ? Date.UTC(now.getUTCFullYear(), 0, 1)
        : Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - days[range]! + 1);

    return findDeliveries(bikerId, new Date(first - offset));
}