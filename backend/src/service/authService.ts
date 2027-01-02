import type { Response } from "express";
import { and, desc, eq, gt, inArray, isNull } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { db } from "../drizzle/db.js";
import { userSessions } from "../drizzle/schema.js";
import { sha256 } from "../lib/tokenHelper.js";
import { jwt_access_token, jwt_refresh_token, verifyRefreshToken } from "../lib/jwt.js";
import { AppError } from "../error/AppError.js";
import { createCustomer, findUserByEmail, findUserById, revokeSessionByHash, type SafeUser } from "../repository/authRepository.js";
import { authPayload } from "../types/authPayload.js";
import { isDeactivatedBiker } from "../repository/courierRepository.js";


const MAX_DEVICE = 5;
// should match the refresh token's expiry
const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export const publicUser = (u: SafeUser) => ({
    id: u.userId,
    email: u.email,
    phoneNumber: u.phoneNumber,
    role: u.role,
});

export async function issueToken(res: Response, user: authPayload) {
    const payload: authPayload = {userId:user.userId, role:user.role}
    const accessToken = jwt_access_token(payload);
    const refreshToken = jwt_refresh_token(payload);

    await db.transaction(async (tx) => {
        await tx.insert(userSessions).values({
            userId: user.userId,
            refreshTokenHash: sha256(refreshToken),
            deviceName: res.req.get("user-agent")?.slice(0, 150),
            ipAddress: res.req.ip,
            expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
        });

        // active sessions beyond the newest MAX_DEVICE
        const oldSessions = await tx
            .select({ sessionId: userSessions.sessionId })
            .from(userSessions)
            .where(and(
                eq(userSessions.userId, user.userId),
                isNull(userSessions.revokedAt),
                gt(userSessions.expiresAt, new Date()),
            ))
            .orderBy(desc(userSessions.lastUsedAt))
            .offset(MAX_DEVICE);

        if (oldSessions.length > 0) {
            await tx
                .update(userSessions)
                .set({ revokedAt: new Date() })
                .where(inArray(userSessions.sessionId, oldSessions.map((s) => s.sessionId)));
        }
    });

    return { accessToken, refreshToken };
}

export async function registerUser(
    fullname: string,
    email: string,
    phoneNumber: string,
    password: string,
) {
    if (!/^\d{10}$/.test(String(phoneNumber))) {   // use your request body variable
        throw new AppError(400, "Phone number must be exactly 10 digits");
    }

    if (!fullname?.trim() || !email?.trim() || !phoneNumber?.trim() || !password) {
        throw new AppError(400, "All fields are required!");
    }

    const normalizedEmail = email.toLowerCase().trim();
    if (await findUserByEmail(normalizedEmail)) {
        throw new AppError(409, "Email already exists");
    }
    if(password.length<8){
        throw new AppError(400,'Password must be at least 8 characters')
    }
    const passwordHash = await bcrypt.hash(password, 10);

    try {
        const user = await createCustomer(
            fullname.trim(), normalizedEmail, phoneNumber.trim(), passwordHash,
        );
        return publicUser(user);
    } catch (err) {
        // 23505 = unique violation (duplicate phone, or email taken a moment ago)
        const e = err as { code?: string; cause?: { code?: string } };
        if (e.code === "23505" || e.cause?.code === "23505") {
            throw new AppError(409, "Email or phone number already exists");
        }
        throw err;
    }
}

export async function loginUser(res:Response, email:string, password:string){
    if(typeof email !== "string"||typeof password !== "string" ||!email?.trim()||!password?.trim()){
        throw new AppError(400,'Email and password are required!')
    }
    const user = await findUserByEmail(email.toLowerCase().trim())
    if(!user || !(await bcrypt.compare(password, user.passwordHash))){
        throw new AppError(401, "Invalid email or password")
    }

    if (await isDeactivatedBiker(user.userId)) {
        throw new AppError(403, "This account is deactivated");
    }

    const {accessToken, refreshToken} = await issueToken(res,user)
    return {user:publicUser(user), accessToken, refreshToken}
}

export async function refreshSession(res: Response, token: unknown) {
    if (typeof token !== "string") throw new AppError(401, "Not logged in");
    const { userId } = verifyRefreshToken(token);
    const hash = sha256(token);

    // revoke in one query, so only one request can use this token
    const [session] = await db
        .update(userSessions)
        .set({ revokedAt: new Date(), revokedReason: "rotated" })
        .where(and(
            eq(userSessions.refreshTokenHash, hash),
            isNull(userSessions.revokedAt),
            gt(userSessions.expiresAt, new Date()),
        ))
        .returning({ sessionId: userSessions.sessionId });

    if (!session) {
        const [old] = await db.select().from(userSessions)
            .where(eq(userSessions.refreshTokenHash, hash));

        // reused well after rotation: possible theft (10s allows for two tabs)
        if (old?.revokedReason === "rotated" && old.revokedAt
            && Date.now() - old.revokedAt.getTime() > 10_000) {
            await db.update(userSessions)
                .set({ revokedAt: new Date(), revokedReason: "reuse" })
                .where(and(eq(userSessions.userId, userId), isNull(userSessions.revokedAt)));
        }
        throw new AppError(401, "Session is no longer valid");
    }

    const user = await findUserById(userId);
    if (!user) throw new AppError(401, "User not found");

    if (await isDeactivatedBiker(user.userId)) {
        throw new AppError(403, "This account is deactivated");
    }

    const tokens = await issueToken(res, user);
    return { user: publicUser(user), ...tokens };
}

export async function logoutUser(token:unknown){
    if(typeof token!=='string') return

    await revokeSessionByHash(sha256(token))
}