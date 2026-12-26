import  type { Request, Response, NextFunction } from "express";
import { AppError } from "../error/AppError";
import { verifyAccessToken } from "../lib/jwt";

export function authMiddleware(
    req:Request,
    res:Response,
    next:NextFunction
){
    try{
        const authHeaders = req.headers.authorization
        if(!authHeaders?.startsWith('Bearer ')){
            next(new AppError(401,'Missing access token!'))
            return
        }
        const token = authHeaders?.split(' ')[1]
        if(!token){
            next(new AppError(403,'Invalid access token'))
            return
        }

        req.user = verifyAccessToken(token)
        next()
    }catch(error){
        next(error)
    }
}