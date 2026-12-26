import type { Request, Response } from "express";
import { issueToken, registerUser } from "../service/authService.js"; // check this path
import { refreshCookie } from "../lib/tokenHelper.js";

//const REFRESH_COOKIE_MS = 7 * 24 * 60 * 60 * 1000;

// Express 5 passes errors thrown here to your error middleware
export async function register(req: Request, res: Response) {
    const { fullname, email, phoneNumber, password } = req.body ?? {};

    const user = await registerUser(fullname, email, phoneNumber, password);

    const { accessToken, refreshToken } = await issueToken(res, {
        userId: user.id,
        email: user.email,
        phoneNumber: user.phoneNumber,
        role: user.role,
    });

    res.cookie("refreshToken", refreshToken, refreshCookie);

    res.status(201).json({ user, accessToken });
}