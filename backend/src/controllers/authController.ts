import type { NextFunction, Request, Response } from "express";
import { issueToken, loginUser, logoutUser, refreshSession, registerUser } from "../service/authService.js"; // check this path
import { clearCookieOption, refreshCookie } from "../lib/tokenHelper.js";

//const REFRESH_COOKIE_MS = 7 * 24 * 60 * 60 * 1000;

// Express 5 passes errors thrown here to your error middleware
export async function register(req: Request, res: Response) {
    const { fullname, email, phoneNumber, password } = req.body ?? {};

    const user = await registerUser(fullname, email, phoneNumber, password);

    const { accessToken, refreshToken } = await issueToken(res, {
        userId: user.id,
        role: user.role,
    });

    res.cookie("refreshToken", refreshToken, refreshCookie);

    res.status(201).json({ user, accessToken });
}

export async function login(req:Request, res:Response, next:NextFunction){
    try{
        const {email, password} = req.body ?? {}
        const {user, accessToken, refreshToken} = await loginUser(res,email, password)

        res.cookie("refreshToken", refreshToken, refreshCookie)
        res.json({success:true,message:"Login successfully🎉",user, accessToken})
    }catch(error){
        next(error)
    }
}

export async function refresh(req: Request, res: Response, next: NextFunction) {
    try {
        const { user, accessToken, refreshToken } =
            await refreshSession(res, req.cookies?.refreshToken);

        res.cookie("refreshToken", refreshToken, refreshCookie);
        res.json({ accessToken });
    } catch (err) {
        next(err);
    }
}

export async function logout(req: Request, res: Response, next: NextFunction) {
    try {
        await logoutUser(req.cookies?.refreshToken);
        res.clearCookie("refreshToken", clearCookieOption);
        res.status(200).json({
            success:true,
            message:"Logged out successfully!"
        });
    } catch (err) {
        next(err);
    }
}