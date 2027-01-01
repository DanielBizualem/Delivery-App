import { Router } from "express";
import { login, logout, refresh, register } from "../controllers/authController.js";
import rateLimit from "express-rate-limit";
import { requestReset, resetPassword } from "../service/passwordService.js";

export const authRouter = Router()

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 2,
    skipSuccessfulRequests: true,
    message: { message: "Too many attempts. blocked for 15 minutes." },
});

const resetLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5 });


authRouter.post('/register',register)
authRouter.post('/login',loginLimiter, login)
authRouter.post("/refresh", refresh);
authRouter.post("/logout", logout);
authRouter.post("/forgot-password", resetLimiter, async (req, res) => {
    await requestReset(req.body?.email);
    res.json({ message: "If that email is registered, a reset link has been sent." });
});

authRouter.post("/reset-password", resetLimiter, async (req, res) => {
    await resetPassword(req.body?.token, req.body?.password);
    res.json({ message: "Password updated" });
});