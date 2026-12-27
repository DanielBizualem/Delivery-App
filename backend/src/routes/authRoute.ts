import { Router } from "express";
import { login, logout, refresh, register } from "../controllers/authController.js";
import rateLimit from "express-rate-limit";

export const authRouter = Router()

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    skipSuccessfulRequests: true,
    message: { message: "Too many attempts. Try again later." },
});

authRouter.post('/register',register)
authRouter.post('/login',loginLimiter, login)
authRouter.post("/refresh", refresh);
authRouter.post("/logout", logout);