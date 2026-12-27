import crypto from "crypto";
import bcrypt from "bcryptjs";
import { AppError } from "../error/AppError.js";
import { insertCourier, setCourierActive } from "../repository/courierRepository.js";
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