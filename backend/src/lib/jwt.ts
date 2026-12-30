import 'dotenv/config.js'
import { env } from "../config/env.js";
import { authPayload } from "../types/authPayload.js";
import jwt from 'jsonwebtoken'
import { SignOptions } from "jsonwebtoken";
import { AppError } from '../error/AppError.js';
import crypto from 'crypto'


export function jwt_access_token(payload:authPayload):string{
    const options:SignOptions = {
        expiresIn:env.expire_time as SignOptions['expiresIn']
    }
    if(!env.jwt_access_token){
        throw new AppError(500,'Access Token secret is not configured!')
    }
    return jwt.sign(payload,env.jwt_access_token,options)
}

export function jwt_refresh_token(payload:authPayload):string{
    if(!env.jwt_refresh_token){
        throw new AppError(500,'Refresh token secret is not configured!')
    }
    return jwt.sign(payload,env.jwt_refresh_token, {expiresIn:'7d', jwtid:crypto.randomUUID()})
}

export function verifyAccessToken(token: string): authPayload {
    if (!env.jwt_access_token) {
        throw new AppError(500, 'Access token secret is not configured!')
    }
    try {
        return jwt.verify(token, env.jwt_access_token) as authPayload
    } catch (error) {
        console.log("JWT error:", (error as Error).message) // temporary
        throw new AppError(401, 'Invalid or expired access token!')
    }
}

export function verifyRefreshToken(token: string): authPayload {
    if (!env.jwt_refresh_token) {
        throw new AppError(500, 'Refresh token secret is not configured!')
    }
    try {
        return jwt.verify(token, env.jwt_refresh_token) as authPayload
    } catch {
        throw new AppError(401, 'Invalid or expired refresh token!')
    }
}