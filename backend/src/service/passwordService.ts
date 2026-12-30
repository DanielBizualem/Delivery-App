import crypto from "crypto";
import bcrypt from "bcryptjs";
import { AppError } from "../error/AppError.js";
import { sha256 } from "../lib/tokenHelper.js";
import { findUserByEmail } from "../repository/authRepository.js";
import { applyReset, saveReset } from "../repository/passwordRepository.js";

async function sendMail(to: string, link: string) {
    if (!process.env.RESEND_API_KEY) {
        if (process.env.NODE_ENV !== "production") console.log("Reset link:", link);
        return;
    }
    const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            from: process.env.MAIL_FROM ?? "onboarding@resend.dev",
            to,
            subject: "Reset your password",
            text: `Reset your password within 15 minutes:\n${link}\n\nIgnore this if you didn't ask.`,
        }),
    });
    if (!res.ok) throw new Error(await res.text());
}

export async function requestReset(email: unknown) {
    if (typeof email !== "string" || !email.trim()) throw new AppError(400, "Email is required");

    const user = await findUserByEmail(email.toLowerCase().trim());
    if (!user) return; // same response, so nobody can discover accounts

    const token = crypto.randomBytes(32).toString("hex");
    await saveReset(user.userId, sha256(token), new Date(Date.now() + 15 * 60 * 1000));

    // not awaited, so response time doesn't reveal the account
    sendMail(user.email, `${process.env.CLIENT_URL}/reset-password#${token}`)
        .catch((err) => console.error("Email failed:", err.message));
}

export async function resetPassword(token: unknown, password: unknown) {
    if (typeof token !== "string" || typeof password !== "string" || password.length < 8) {
        throw new AppError(400, "A valid link and a password of 8+ characters are required");
    }
    const done = await applyReset(sha256(token), await bcrypt.hash(password, 10));
    if (!done) throw new AppError(400, "This link is invalid or has expired");
}