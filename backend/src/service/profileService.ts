
import cloudinary from "../config/cloudinary.js"; // adjust
import * as repo from "../repository/profileRepository.js";
import { AppError } from "../error/AppError.js";
import bcrypt from "bcryptjs";
import { z } from "zod";


async function getUser(userId: string) {
    const user = await repo.findUser(userId);
    if (!user) throw new AppError(404, "User not found");
    return user;
}

export async function getProfile(userId: string) {
    const { email, phoneNumber, role } = await getUser(userId);
    return { email, phoneNumber, photoUrl: await repo.findPhoto(userId, role) };
}

const changesSchema = z.object({
    email: z.string().trim().toLowerCase().email(),
    phoneNumber: z.string().trim().regex(/^\d{10}$/),
    currentPassword: z.string().min(1),
    newPassword: z.string().min(8).max(72).or(z.literal("")),
});

export async function updateProfile(userId: string, sessionId: string, body: unknown) {
    const parsed = changesSchema.safeParse(body);
    if (!parsed.success) throw new AppError(400, "Check your details (new password needs 8+ characters)");
    if (!parsed.success) {
        throw new AppError(400, "Check your details (phone needs 10 digits, new password 8+ characters)");
    }
    const { email, phoneNumber, currentPassword, newPassword } = parsed.data;

    const user = await getUser(userId);
    if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
        throw new AppError(400, "Current password is incorrect");
    }
    const passwordHash = newPassword ? await bcrypt.hash(newPassword, 12) : undefined;

    try {
        await repo.updateAccount(userId, sessionId, { email, phoneNumber, passwordHash });
    } catch (err: any) {
        if (err.cause?.code === "23505") throw new AppError(409, "Email or phone number is already in use");
        throw err;
    }
}

export async function uploadPhoto(userId: string, file?: Express.Multer.File) {
    if (!file || !["image/jpeg", "image/png", "image/webp"].includes(file.mimetype) || file.size > 2_000_000) {
        throw new AppError(400, "Use a JPG, PNG or WebP under 2 MB");
    }
    const { role } = await getUser(userId);
    const data = `data:${file.mimetype};base64,${file.buffer.toString("base64")}`;
    const { secure_url } = await cloudinary.uploader.upload(data, { folder: "profiles", resource_type: "image" });
    await repo.updatePhoto(userId, role, secure_url);
    return { photoUrl: secure_url };
}

export async function getSessions(userId: string, currentSessionId: string) {
    const rows = await repo.findActiveSessions(userId);
    return rows.map((s) => ({ ...s, current: s.sessionId === currentSessionId }));
}

export async function logoutDevice(userId: string, sessionId: string) {
    if (!z.string().uuid().safeParse(sessionId).success) throw new AppError(400, "Invalid session id");
    const [session] = await repo.revokeSession(userId, sessionId);
    if (!session) throw new AppError(404, "Session not found");
}